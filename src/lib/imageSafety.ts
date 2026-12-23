// Pure, dependency-free image validation for owner uploads.
//
// Uploaded photos are untrusted bytes: the declared MIME type and filename
// are never believed. Everything here works from magic bytes and container
// structure, with hard caps checked *before* any decoder runs so a small
// file cannot expand into gigabytes of pixels (decompression bomb).

export type ImageKind = "jpeg" | "png" | "webp" | "heic";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
// iPhone HEIC tops out at 48 MP (8064x6048). 50 MP leaves headroom while
// bounding raw RGBA decode memory to ~200 MB inside the isolated worker.
export const MAX_IMAGE_PIXELS = 50_000_000;
export const MAX_IMAGE_SIDE = 12_000;

export interface ImageInfo {
  kind: ImageKind;
  width: number;
  height: number;
}

const HEIC_MAJOR_BRANDS = new Set([
  "heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs",
  "mif1", "mif2", "msf1",
]);

function ascii(buf: Buffer, start: number, len: number): string {
  return buf.subarray(start, start + len).toString("latin1");
}

/** Sniff the real format from magic bytes; null when not a supported photo. */
export function sniffImageKind(buf: Buffer): ImageKind | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }
  if (
    buf.length >= 8 &&
    buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return "png";
  }
  if (buf.length >= 12 && ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 4) === "WEBP") {
    return "webp";
  }
  if (buf.length >= 12 && ascii(buf, 4, 4) === "ftyp") {
    const boxSize = buf.readUInt32BE(0);
    // ftyp must be a sane, fully-present first box (size 0/1 = to-EOF/64-bit,
    // neither is valid for ftyp in a phone photo).
    if (boxSize < 16 || boxSize > buf.length || boxSize % 4 !== 0) return null;
    const major = ascii(buf, 8, 4);
    const compatible: string[] = [];
    for (let i = 16; i + 4 <= boxSize; i += 4) compatible.push(ascii(buf, i, 4));
    const hevcBrand = (b: string) =>
      b.startsWith("hei") || b.startsWith("hev") || b === "mif1" || b === "mif2" || b === "msf1";
    // AVIF files also use mif1/miaf brands; an AV1-coded file is not an
    // iPhone HEIC and the HEVC decoder would reject it, so require an
    // HEVC-family brand and no avif major brand.
    if (major === "avif" || major === "avis") return null;
    if (HEIC_MAJOR_BRANDS.has(major) && (hevcBrand(major) || compatible.some(hevcBrand))) {
      if (major === "mif1" || major === "mif2" || major === "msf1") {
        // Generic HEIF brand: only accept when a compatible brand says HEVC,
        // otherwise it could be AVIF (avif/miaf) which we do not decode.
        if (!compatible.some((b) => b.startsWith("hei") || b.startsWith("hev"))) return null;
      }
      return "heic";
    }
  }
  return null;
}

function dimsOk(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width >= 1 &&
    height >= 1 &&
    width <= MAX_IMAGE_SIDE &&
    height <= MAX_IMAGE_SIDE &&
    width * height <= MAX_IMAGE_PIXELS
  );
}

function jpegDimensions(buf: Buffer): { width: number; height: number } | null {
  let i = 2;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xda) return null; // scan data before any SOF: malformed
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd9) || marker === 0x01) {
      i += 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > buf.length) return null;
    // SOF0..SOF15 except DHT(C4), JPG(C8), DAC(CC) carry frame dimensions.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      if (len < 7) return null;
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

function pngDimensions(buf: Buffer): { width: number; height: number } | null {
  // First chunk must be a 13-byte IHDR.
  if (buf.length < 8 + 8 + 13) return null;
  if (buf.readUInt32BE(8) !== 13 || ascii(buf, 12, 4) !== "IHDR") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function webpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 21) return null;
  const chunk = ascii(buf, 12, 4);
  if (chunk === "VP8X" && buf.length >= 30) {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width: w, height: h };
  }
  if (chunk === "VP8 " && buf.length >= 30) {
    // Lossy keyframe: 14-bit dimensions after the 3-byte frame tag + magic.
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) return null;
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L" && buf.length >= 25) {
    if (buf[20] !== 0x2f) return null;
    const bits = buf.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  return null;
}

interface Box {
  type: string;
  start: number; // payload start
  end: number; // exclusive
}

/** Walk ISOBMFF boxes in [start,end); returns null on any structural lie. */
function walkBoxes(buf: Buffer, start: number, end: number, maxBoxes = 512): Box[] | null {
  const boxes: Box[] = [];
  let i = start;
  while (i + 8 <= end) {
    if (boxes.length >= maxBoxes) return null;
    let size = buf.readUInt32BE(i);
    const type = ascii(buf, i + 4, 4);
    let header = 8;
    if (size === 1) {
      // 64-bit largesize: reject anything beyond the buffer (and beyond
      // safe-integer range) instead of trusting it.
      if (i + 16 > end) return null;
      const big = buf.readBigUInt64BE(i + 8);
      if (big > BigInt(end - i) || big < BigInt(16)) return null;
      size = Number(big);
      header = 16;
    } else if (size === 0) {
      size = end - i; // box extends to end of parent (only sane for mdat)
    }
    if (size < header || i + size > end) return null;
    boxes.push({ type, start: i + header, end: i + size });
    i += size;
  }
  // Trailing garbage that cannot hold a box header is a structural lie,
  // except a few zero padding bytes some muxers append.
  if (i !== end && !(end - i < 8 && buf.subarray(i, end).every((b) => b === 0))) {
    return null;
  }
  return boxes;
}

/**
 * Largest `ispe` (image spatial extents) declared in a HEIF file, read from
 * meta/iprp/ipco without decoding. This is the pre-decode bomb check: the
 * decoder is only ever handed files whose declared pixels fit the cap, and
 * the decoded size is verified again afterwards.
 */
export function heifDimensions(buf: Buffer): { width: number; height: number } | null {
  const top = walkBoxes(buf, 0, buf.length);
  if (!top || top[0]?.type !== "ftyp") return null;
  const meta = top.find((b) => b.type === "meta");
  if (!meta || meta.end - meta.start < 4) return null;
  // meta is a FullBox: 4 bytes version/flags before child boxes.
  const metaChildren = walkBoxes(buf, meta.start + 4, meta.end);
  const iprp = metaChildren?.find((b) => b.type === "iprp");
  if (!iprp) return null;
  const iprpChildren = walkBoxes(buf, iprp.start, iprp.end);
  const ipco = iprpChildren?.find((b) => b.type === "ipco");
  if (!ipco) return null;
  const ipcoChildren = walkBoxes(buf, ipco.start, ipco.end);
  if (!ipcoChildren) return null;
  let best: { width: number; height: number } | null = null;
  for (const box of ipcoChildren) {
    if (box.type !== "ispe") continue;
    // ispe is a FullBox: version/flags(4) + width(4) + height(4).
    if (box.end - box.start < 12) return null;
    const width = buf.readUInt32BE(box.start + 4);
    const height = buf.readUInt32BE(box.start + 8);
    if (width === 0 || height === 0) return null;
    if (!best || width * height > best.width * best.height) best = { width, height };
  }
  return best;
}

/**
 * Validate an uploaded photo end-to-end (size, magic, declared dimensions).
 * Returns null for anything unsupported, malformed, or over the caps.
 */
export function inspectImage(buf: Buffer): ImageInfo | null {
  if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null;
  const kind = sniffImageKind(buf);
  if (!kind) return null;
  const dims =
    kind === "jpeg"
      ? jpegDimensions(buf)
      : kind === "png"
        ? pngDimensions(buf)
        : kind === "webp"
          ? webpDimensions(buf)
          : heifDimensions(buf);
  if (!dims || !dimsOk(dims.width, dims.height)) return null;
  return { kind, width: dims.width, height: dims.height };
}

/** Remove JPEG APP1 (EXIF/XMP) and comment segments; null when malformed. */
export function stripJpegMetadata(buf: Buffer): Buffer | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  const parts: Buffer[] = [buf.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xda) break; // start of scan: rest is image data
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd9) || marker === 0x01) {
      parts.push(buf.subarray(i, i + 2));
      i += 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > buf.length) return null;
    // APP1 = EXIF/XMP, COM = free-text comment (can carry location notes).
    if (marker !== 0xe1 && marker !== 0xfe) parts.push(buf.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  if (i + 2 > buf.length) return null;
  // Keep scan data only through EOI; appended payloads after EOI
  // (polyglots) never survive storage.
  const scan = buf.subarray(i);
  let end = scan.length;
  for (let j = 0; j + 1 < scan.length; j += 1) {
    if (scan[j] === 0xff && scan[j + 1] === 0xd9) { end = j + 2; break; }
    if (scan[j] === 0xff && scan[j + 1] === 0x00) j += 1; // stuffed byte
  }
  parts.push(scan.subarray(0, end));
  return Buffer.concat(parts);
}

const PNG_DROP = new Set(["eXIf", "tEXt", "iTXt", "zTXt", "tIME", "iCCP", "acTL", "fcTL", "fdAT"]);

/** Remove PNG EXIF/text chunks; null when chunk structure is malformed. */
export function stripPngMetadata(buf: Buffer): Buffer | null {
  if (sniffImageKind(buf) !== "png") return null;
  const parts: Buffer[] = [buf.subarray(0, 8)];
  let i = 8;
  let sawIend = false;
  while (i + 12 <= buf.length) {
    const len = buf.readUInt32BE(i);
    const type = ascii(buf, i + 4, 4);
    if (len > buf.length || i + 12 + len > buf.length) return null;
    if (!PNG_DROP.has(type)) parts.push(buf.subarray(i, i + 12 + len));
    i += 12 + len;
    if (type === "IEND") {
      sawIend = true;
      break;
    }
  }
  if (!sawIend) return null;
  return Buffer.concat(parts);
}

/** Remove WebP EXIF/XMP chunks and clear their VP8X flags; null if malformed. */
export function stripWebpMetadata(buf: Buffer): Buffer | null {
  if (sniffImageKind(buf) !== "webp" || buf.length < 12) return null;
  const riffSize = buf.readUInt32LE(4);
  if (riffSize + 8 > buf.length) return null;
  const end = riffSize + 8;
  const parts: Buffer[] = [];
  let i = 12;
  while (i + 8 <= end) {
    const type = ascii(buf, i, 4);
    const len = buf.readUInt32LE(i + 4);
    const padded = len + (len % 2);
    if (i + 8 + padded > end) return null;
    if (type !== "EXIF" && type !== "XMP ") {
      const chunk = Buffer.from(buf.subarray(i, i + 8 + padded));
      if (type === "VP8X" && chunk.length >= 9) {
        // Clear EXIF (0x08) and XMP (0x04) feature flags in VP8X.
        chunk[8] &= ~0x0c;
      }
      parts.push(chunk);
    }
    i += 8 + padded;
  }
  if (parts.length === 0) return null;
  const body = Buffer.concat(parts);
  const header = Buffer.alloc(12);
  header.write("RIFF", 0, "latin1");
  header.writeUInt32LE(4 + body.length, 4);
  header.write("WEBP", 8, "latin1");
  return Buffer.concat([header, body]);
}

/** Strip location/identity metadata from a validated non-HEIC photo. */
export function stripImageMetadata(buf: Buffer, kind: ImageKind): Buffer | null {
  if (kind === "jpeg") return stripJpegMetadata(buf);
  if (kind === "png") return stripPngMetadata(buf);
  if (kind === "webp") return stripWebpMetadata(buf);
  return null; // HEIC is re-encoded from pixels; metadata never carries over.
}
