import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createPublishMedia } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED: Record<string, (b: Buffer) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/webp": (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
};

/** Upload a photo from the owner's phone for an Instagram post. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) {
    return NextResponse.json({ error: "demo", message: "Demo workspaces cannot upload publish photos." }, { status: 403 });
  }
  const limited = checkRateLimit(`publish-media:${user.id}`, 30, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const form = await req.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) return NextResponse.json({ error: "photo_required" }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "photo_too_large", message: "Photo must be under 8 MB." }, { status: 400 });
  }
  const raw = Buffer.from(await file.arrayBuffer());
  const brand = raw.subarray(4, 12).toString("latin1");
  if (/ftyp(heic|heix|hevc|mif1|msf1)/.test(brand) || /heic|heif/i.test(file.type)) {
    return NextResponse.json({ error: "photo_heic", message: "HEIC photos are not supported yet. In iPhone Settings > Camera > Formats choose Most Compatible, or share the photo as JPG." }, { status: 400 });
  }
  const check = ALLOWED[file.type];
  if (!check) {
    return NextResponse.json({ error: "photo_type", message: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  }
  const data = file.type === "image/jpeg" ? stripJpegExif(raw) : raw;
  if (!check(data)) {
    return NextResponse.json({ error: "photo_type", message: "That file is not a valid photo." }, { status: 400 });
  }
  const id = randomUUID();
  createPublishMedia(user.id, id, file.type, data);
  return NextResponse.json({ mediaId: id }, { status: 201 });
}

/** Remove JPEG APP1 (EXIF/GPS) segments before storage. */
function stripJpegExif(b: Buffer): Buffer {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return b;
  const parts: Buffer[] = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1];
    if (marker === 0xda) break; // start of scan: rest is image data
    const len = b.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > b.length) return b;
    if (marker !== 0xe1) parts.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  parts.push(b.subarray(i));
  return Buffer.concat(parts);
}
