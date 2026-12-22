import { Worker } from "node:worker_threads";
import { inspectImage, MAX_IMAGE_PIXELS, MAX_IMAGE_SIDE } from "./imageSafety.ts";

// HEIC/HEIF (iPhone) -> JPEG conversion, fully on this server: the photo is
// never sent to a third-party converter.
//
// Dependency choice (vetted 2026-12-22):
// - `heic-decode` 2.1.0 (ISC) wraps `libheif-js` — libheif (the reference
//   HEIF library, actively maintained) compiled to WebAssembly. WASM runs
//   in a sandboxed linear memory, so a malicious file cannot reach host
//   memory the way a native decoder bug could. No native build step, works
//   on the Alpine deploy image. (libheif-js itself is LGPL-3.0; used
//   unmodified as a library.)
// - `jpeg-js` 0.4.4 (BSD-3-Clause) pure-JS JPEG encoder; output is built
//   from raw pixels, so EXIF/GPS from the HEIC can never carry over.
// - Rejected: `sharp` prebuilds cannot decode HEVC-HEIC (patent-encumbered,
//   only AVIF); `heic2any` is browser-only and unmaintained since 2023 with
//   an old libheif; shelling out to ffmpeg/heif-convert needs system
//   packages the deploy image does not have and a native attack surface.
//
// Safety layers, in order:
// 1. inspectImage(): magic bytes + declared `ispe` dimensions + size caps
//    are verified before any decoder sees the file (bomb check).
// 2. Decoding runs in a disposable worker thread with a hard heap limit
//    and a timeout; a crash/OOM/hang kills only that worker. The library
//    itself recommends a worker because decoding is mostly synchronous.
// 3. At most 2 conversions run at once; extra requests fail fast as "busy"
//    instead of queueing unbounded memory.
// 4. Decoded dimensions are re-checked against the caps, pixels are
//    downscaled inside the worker, and only the finished JPEG (re-inspected
//    here) crosses back to the main thread.

export type HeicConvertErrorCode = "invalid" | "too_large" | "busy" | "failed";

export class HeicConvertError extends Error {
  code: HeicConvertErrorCode;
  constructor(code: HeicConvertErrorCode) {
    super(code);
    this.code = code;
  }
}

export interface ConvertedPhoto {
  data: Buffer;
  width: number;
  height: number;
}

const MAX_CONCURRENT = 2;
const WORKER_TIMEOUT_MS = 20_000;
// 50 MP RGBA is ~200 MB; libheif needs its own frame buffers on top.
const WORKER_HEAP_MB = 512;

let active = 0;

// Worker source is inline so the standalone bundle needs no extra file
// tracing; it resolves the two decoder packages from the app root.
const WORKER_SOURCE = `
const { parentPort, workerData } = require("node:worker_threads");
const { createRequire } = require("node:module");
const appRequire = createRequire(workerData.appRoot + "/package.json");
const decode = appRequire("heic-decode");
const jpeg = appRequire("jpeg-js");

function downscale(data, width, height, maxDimension) {
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  if (scale === 1) return { data, width, height };
  const outW = Math.max(1, Math.round(width * scale));
  const outH = Math.max(1, Math.round(height * scale));
  const out = new Uint8ClampedArray(outW * outH * 4);
  // Area-average sampling: each output pixel averages its source block,
  // which keeps nail detail readable without a heavyweight resampler.
  for (let y = 0; y < outH; y++) {
    const srcY0 = Math.floor((y * height) / outH);
    const srcY1 = Math.max(srcY0 + 1, Math.floor(((y + 1) * height) / outH));
    for (let x = 0; x < outW; x++) {
      const srcX0 = Math.floor((x * width) / outW);
      const srcX1 = Math.max(srcX0 + 1, Math.floor(((x + 1) * width) / outW));
      let r = 0, g = 0, b = 0, n = 0;
      for (let sy = srcY0; sy < srcY1; sy++) {
        let idx = (sy * width + srcX0) * 4;
        for (let sx = srcX0; sx < srcX1; sx++, idx += 4) {
          r += data[idx]; g += data[idx + 1]; b += data[idx + 2]; n++;
        }
      }
      const o = (y * outW + x) * 4;
      out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = 255;
    }
  }
  return { data: out, width: outW, height: outH };
}

(async () => {
  try {
    const input = Buffer.from(workerData.bytes);
    const decoded = await decode({ buffer: input });
    const { width, height, data } = decoded;
    if (
      !Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || height < 1 ||
      width > ${MAX_IMAGE_SIDE} || height > ${MAX_IMAGE_SIDE} ||
      width * height > ${MAX_IMAGE_PIXELS} ||
      !data || data.length < width * height * 4
    ) {
      parentPort.postMessage({ ok: false, code: "too_large" });
      return;
    }
    const scaled = downscale(data, width, height, workerData.maxDimension);
    const encoded = jpeg.encode(
      { data: Buffer.from(scaled.data.buffer, scaled.data.byteOffset, scaled.data.byteLength),
        width: scaled.width, height: scaled.height },
      85,
    );
    parentPort.postMessage({
      ok: true,
      width: scaled.width,
      height: scaled.height,
      jpeg: new Uint8Array(encoded.data),
    });
  } catch {
    parentPort.postMessage({ ok: false, code: "failed" });
  }
})();
`;

/**
 * Convert a validated HEIC/HEIF buffer to a metadata-free JPEG no larger
 * than `maxDimension` on its longest side. Throws HeicConvertError.
 */
export async function convertHeicToJpeg(
  buf: Buffer,
  maxDimension: number,
): Promise<ConvertedPhoto> {
  const info = inspectImage(buf);
  if (!info || info.kind !== "heic") throw new HeicConvertError("invalid");
  if (active >= MAX_CONCURRENT) throw new HeicConvertError("busy");
  active += 1;
  try {
    const result = await runWorker(buf, maxDimension);
    const data = Buffer.from(result.jpeg);
    // Never trust the worker output blindly: re-inspect the JPEG.
    const check = inspectImage(data);
    if (!check || check.kind !== "jpeg" || check.width !== result.width || check.height !== result.height) {
      throw new HeicConvertError("failed");
    }
    return { data, width: result.width, height: result.height };
  } finally {
    active -= 1;
  }
}

function runWorker(
  buf: Buffer,
  maxDimension: number,
): Promise<{ jpeg: Uint8Array; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_SOURCE, {
      eval: true,
      workerData: {
        bytes: new Uint8Array(buf),
        maxDimension,
        appRoot: process.cwd(),
      },
      resourceLimits: { maxOldGenerationSizeMb: WORKER_HEAP_MB },
    });
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      void worker.terminate();
      reject(new HeicConvertError("failed"));
    }, WORKER_TIMEOUT_MS);
    worker.once("message", (msg: { ok: boolean; code?: string; jpeg?: Uint8Array; width?: number; height?: number }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      void worker.terminate();
      if (msg.ok && msg.jpeg && msg.width && msg.height) {
        resolve({ jpeg: msg.jpeg, width: msg.width, height: msg.height });
      } else {
        reject(new HeicConvertError(msg.code === "too_large" ? "too_large" : "failed"));
      }
    });
    worker.once("error", () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new HeicConvertError("failed"));
    });
    worker.once("exit", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new HeicConvertError(code === 0 ? "failed" : "failed"));
    });
  });
}

