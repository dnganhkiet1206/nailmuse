import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { convertHeicToJpeg, HeicConvertError } from "@/lib/heicConvert";
import { inspectImage, MAX_IMAGE_BYTES } from "@/lib/imageSafety";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { readFormDataCapped } from "@/lib/http";
import { claimDurableRate } from "@/lib/db";

/**
 * Convert an iPhone HEIC/HEIF photo to a small JPEG for the photo-caption
 * tool. Conversion happens on this server in an isolated worker; the photo
 * is not stored and not sent to any third-party converter. The returned
 * data URL feeds the existing caption flow (which re-validates it).
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  if (user.isGuest) return NextResponse.json({ error: "demo", message: "Demo workspaces cannot convert photos." }, { status: 403 });
  if (!claimDurableRate(`photo-convert-day:${user.id}`, 30, 24 * 60 * 60 * 1000)) {
    return rateLimitResponse(3600);
  }
  const limited = checkRateLimit(`photo-convert:${user.id}`, 20, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const form = await readFormDataCapped(req); if(form && [...form.values()].filter(v=>v instanceof File).length>1) return NextResponse.json({error:"photo_too_large"}, {status:413});
  const file = form?.get("photo");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "photo_required", message: "Please choose a photo first." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "photo_too_large", message: "Photo must be under 8 MB." }, { status: 400 });
  }
  const raw = Buffer.from(await file.arrayBuffer());
  const info = inspectImage(raw);
  if (!info || info.kind !== "heic") {
    return NextResponse.json(
      { error: "photo_type", message: "Please choose an iPhone HEIC photo." },
      { status: 400 },
    );
  }
  try {
    const converted = await convertHeicToJpeg(raw, 1024);
    return NextResponse.json({
      imageDataUrl: `data:image/jpeg;base64,${converted.data.toString("base64")}`,
      width: converted.width,
      height: converted.height,
    });
  } catch (error) {
    if (error instanceof HeicConvertError && error.code === "busy") {
      return NextResponse.json(
        { error: "photo_busy", message: "Photo conversion is busy. Try again in a few seconds." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "photo_invalid", message: "That HEIC photo could not be read. Try another photo." },
      { status: 400 },
    );
  }
}
