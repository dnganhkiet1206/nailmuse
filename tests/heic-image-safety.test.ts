import assert from "node:assert/strict";
import test from "node:test";
import {
  inspectImage,
  sniffImageKind,
  stripImageMetadata,
  MAX_IMAGE_BYTES,
} from "../src/lib/imageSafety.ts";
import { convertHeicToJpeg, HeicConvertError } from "../src/lib/heicConvert.ts";

// Synthetic 96x64 HEIC generated locally with pillow-heif (no real photo):
// gradient pixels, EXIF Make="TestPhone", a "GPSSECRET" marker and
// orientation=6 (irot), so tests can prove metadata stripping and that
// rotation is applied (displayed size 64x96).
const HEIC_FIXTURE = Buffer.from(
  `AAAAHGZ0eXBoZWljAAAAAG1pZjFoZWljbWlhZgAAAaFtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAA
ADRpbG9jAAAAAERAAAIAAQAAAAABxQABAAAAAAAAAgUAAgAAAAADygABAAAAAAAAAFAAAAA4aWluZgAAAAAAAgAAABVpbmZlAgAA
AAABAABodmMxAAAAABVpbmZlAgAAAQACAABFeGlmAAAAAA5waXRtAAAAAAABAAAA4GlwcnAAAADAaXBjbwAAAHhodmNDAQNwAAAA
kAAAAAAAHvAA/P34+AAADwNgAAEAGEABDAH//wNwAAADAJAAAAMAAAMAHroCQGEAAQArQgEBA3AAAAMAkAAAAwAAAwAeoDCBBZbq
SSmubgIaDAgAAAMAyAAAAwAIQGIAAQAHRAHBcrAiQAAAABNjb2xybmNseAABAA0ABoAAAAAUaXNwZQAAAAAAAABgAAAAQAAAABBw
aXhpAAAAAAMICAgAAAAJaXJvdAMAAAAYaXBtYQAAAAAAAAABAAEFgQIDBIUAAAAaaXJlZgAAAAAAAAAOY2RzYwACAAEAAQAAAl1t
ZGF0AAACASgBrwW459dJQpkYhrCJfu/e/idmxAc/vclh57qXZ7EsfKKGUZV+X3mrOXv/mNGXx7dn1Z3l0/oll0G9lyF9wUAFoxSM
bhHKpnQNkq2D/tWHUnGaWmfXIDhCEdBaT5PEIMmrZFLxJRDkmVduhH7jzSiTouvs4DqrE5rZYDba/WPHsrsvGfOt+vhl10r562jO
K/EL0fW8mwi5DmxoL5VaXhWvNezc65CiOAj9KrotYE22mKCuCgkqbmKdGdKH30n9sWrTM9Q2x9TZZaiRFCn1FM4HP8/65c7T9CJ5
1Y2a8s9uJVrPOIgNcfkPoZFyUNA0AdURuPdSnQtdt46OiFjKZTNPj9RaS8Tm+dN/ZITy5jpyrd3bNhjlZ4qmoxoXeu7nkwzf/mP/
I27qJkLIAarTRHwKRwe9wsOL0O2l/C/ylCBOPVgqh6YwhU3FdEr31sg503w0fKB0kkzldSKtt2yFp9jSGFn/wz/gaZSQtfJ0x8xB
jBq/K4ebboU3A7RZOPMCJ7yAJ2lBmebk8WxOgPhYj6wtZ99mr3VHPXDYDLJB259bx4qf+fyE/o1k+x23zhHwcfgosjIqf/DP+BtY
/RJ6Qe/Zwea8YXyXJtGGaYdjBqTcBa5kTzabO8ng5IfbbXo3B3bsPJrvQjWpdtyAI8HYjl74p+YP5RFMax+Py2HRQCe2KAAAAAZF
eGlmAABNTQAqAAAACAADAQ8AAgAAAAoAAAAyARIAAwAAAAEABgAAArwAAQAAAAkAAAA8AAAAAFRlc3RQaG9uZQBHUFNTRUNSRVQA`.replace(/\s/g, ""),
  "base64",
);

test("inspectImage sniffs HEIC magic and declared dimensions", () => {
  assert.equal(sniffImageKind(HEIC_FIXTURE), "heic");
  assert.deepEqual(inspectImage(HEIC_FIXTURE), { kind: "heic", width: 96, height: 64 });
});

test("HEIC converts to metadata-free JPEG with rotation applied", async () => {
  const out = await convertHeicToJpeg(HEIC_FIXTURE, 2048);
  assert.equal(out.width, 64);
  assert.equal(out.height, 96);
  assert.deepEqual(inspectImage(out.data), { kind: "jpeg", width: 64, height: 96 });
  const text = out.data.toString("latin1");
  assert.ok(!text.includes("Exif"), "EXIF segment must not survive");
  assert.ok(!text.includes("GPSSECRET"), "GPS marker must not survive");
  assert.ok(!text.includes("TestPhone"), "camera make must not survive");
});

test("HEIC conversion downscales to the requested max dimension", async () => {
  const out = await convertHeicToJpeg(HEIC_FIXTURE, 32);
  assert.equal(Math.max(out.width, out.height), 32);
  assert.equal(out.width, 21);
  assert.equal(out.height, 32);
});

test("fake, truncated and brand-spoofed HEIC files are rejected", async () => {
  const fake = Buffer.concat([
    Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic"), Buffer.alloc(12),
    Buffer.from("not a real photo at all........"),
  ]);
  assert.equal(inspectImage(fake), null);
  await assert.rejects(convertHeicToJpeg(fake, 1024), HeicConvertError);

  const truncated = HEIC_FIXTURE.subarray(0, Math.floor(HEIC_FIXTURE.length / 2));
  await assert.rejects(convertHeicToJpeg(Buffer.from(truncated), 1024), HeicConvertError);

  const avif = Buffer.from(HEIC_FIXTURE);
  avif.write("avif", 8, "latin1"); // major brand spoof: AVIF is not iPhone HEIC
  assert.equal(sniffImageKind(avif), null);
  assert.equal(inspectImage(avif), null);

  const text = Buffer.from("hello, this is a text file renamed to .heic");
  assert.equal(sniffImageKind(text), null);
  await assert.rejects(convertHeicToJpeg(text, 1024), HeicConvertError);
});

test("declared-dimension bomb is rejected before decoding", async () => {
  const bomb = Buffer.from(HEIC_FIXTURE);
  const ispe = bomb.indexOf("ispe");
  assert.ok(ispe > 0);
  // ispe payload: version/flags(4) + width(4) + height(4)
  bomb.writeUInt32BE(12000, ispe + 4 + 4);
  bomb.writeUInt32BE(12000, ispe + 4 + 8);
  assert.equal(inspectImage(bomb), null);
  const started = Date.now();
  await assert.rejects(
    convertHeicToJpeg(bomb, 1024),
    (e: unknown) => e instanceof HeicConvertError && e.code === "invalid",
  );
  assert.ok(Date.now() - started < 1000, "bomb must fail fast, pre-decode");

  const lyingBox = Buffer.from(HEIC_FIXTURE);
  const meta = lyingBox.indexOf("meta");
  lyingBox.writeUInt32BE(0xffffff00, meta - 4); // meta box claims ~4 GB
  assert.equal(inspectImage(lyingBox), null);
});

test("oversize uploads are rejected by size alone", () => {
  const big = Buffer.alloc(MAX_IMAGE_BYTES + 1);
  HEIC_FIXTURE.copy(big);
  assert.equal(inspectImage(big), null);
});

test("conversion concurrency is bounded (third parallel job is busy)", async () => {
  const p1 = convertHeicToJpeg(HEIC_FIXTURE, 64);
  const p2 = convertHeicToJpeg(HEIC_FIXTURE, 64);
  await assert.rejects(
    convertHeicToJpeg(HEIC_FIXTURE, 64),
    (e: unknown) => e instanceof HeicConvertError && e.code === "busy",
  );
  const [a, b] = await Promise.all([p1, p2]);
  assert.equal(a.width, 43);
  assert.equal(b.height, 64);
});

test("JPEG EXIF/comment segments are stripped, image intact", async () => {
  const { data } = await convertHeicToJpeg(HEIC_FIXTURE, 2048);
  const payload = Buffer.from("Exif\0\0GPSSECRET", "latin1");
  const app1 = Buffer.alloc(4 + payload.length);
  app1[0] = 0xff; app1[1] = 0xe1;
  app1.writeUInt16BE(payload.length + 2, 2);
  payload.copy(app1, 4);
  const poisoned = Buffer.concat([data.subarray(0, 2), app1, data.subarray(2)]);
  assert.ok(poisoned.toString("latin1").includes("GPSSECRET"));
  const stripped = stripImageMetadata(poisoned, "jpeg");
  assert.ok(stripped);
  assert.ok(!stripped.toString("latin1").includes("GPSSECRET"));
  assert.deepEqual(inspectImage(stripped), { kind: "jpeg", width: 64, height: 96 });
});

function pngChunk(type: string, payload: Buffer): Buffer {
  const chunk = Buffer.alloc(12 + payload.length);
  chunk.writeUInt32BE(payload.length, 0);
  chunk.write(type, 4, "latin1");
  payload.copy(chunk, 8);
  return chunk; // CRC left zero: stripper is structural, decoder verifies later
}

test("PNG EXIF/text chunks are stripped", () => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(3, 4);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("eXIf", Buffer.from("GPSSECRET")),
    pngChunk("tEXt", Buffer.from("Comment\0GPSSECRET")),
    pngChunk("IDAT", Buffer.alloc(4)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  assert.deepEqual(inspectImage(png), { kind: "png", width: 2, height: 3 });
  const stripped = stripImageMetadata(png, "png");
  assert.ok(stripped);
  assert.ok(!stripped.toString("latin1").includes("GPSSECRET"));
  assert.deepEqual(inspectImage(stripped), { kind: "png", width: 2, height: 3 });
  // Truncated PNG (no IEND) is malformed.
  assert.equal(stripImageMetadata(png.subarray(0, png.length - 12), "png"), null);
});

test("WebP EXIF chunk and VP8X flag are stripped", () => {
  const vp8xPayload = Buffer.alloc(10);
  vp8xPayload[0] = 0x08; // EXIF flag
  vp8xPayload.writeUIntLE(99, 4, 3); // width-1
  vp8xPayload.writeUIntLE(49, 7, 3); // height-1
  const chunk = (type: string, payload: Buffer) => {
    const head = Buffer.alloc(8);
    head.write(type, 0, "latin1");
    head.writeUInt32LE(payload.length, 4);
    return Buffer.concat([head, payload, payload.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)]);
  };
  const body = Buffer.concat([
    chunk("VP8X", vp8xPayload),
    chunk("EXIF", Buffer.from("GPSSECRET!")),
    chunk("VP8 ", Buffer.alloc(10)),
  ]);
  const header = Buffer.alloc(12);
  header.write("RIFF", 0, "latin1");
  header.writeUInt32LE(4 + body.length, 4);
  header.write("WEBP", 8, "latin1");
  const webp = Buffer.concat([header, body]);
  assert.deepEqual(inspectImage(webp), { kind: "webp", width: 100, height: 50 });
  const stripped = stripImageMetadata(webp, "webp");
  assert.ok(stripped);
  assert.ok(!stripped.toString("latin1").includes("GPSSECRET"));
  assert.equal(stripped[20] & 0x08, 0, "VP8X EXIF flag cleared");
  assert.deepEqual(inspectImage(stripped), { kind: "webp", width: 100, height: 50 });
});
