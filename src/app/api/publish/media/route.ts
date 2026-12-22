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
  const check = ALLOWED[file.type];
  if (!check) {
    return NextResponse.json({ error: "photo_type", message: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  }
  const data = Buffer.from(await file.arrayBuffer());
  if (!check(data)) {
    return NextResponse.json({ error: "photo_type", message: "That file is not a valid photo." }, { status: 400 });
  }
  const id = randomUUID();
  createPublishMedia(user.id, id, file.type, data);
  return NextResponse.json({ mediaId: id }, { status: 201 });
}
