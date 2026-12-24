import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { claimDurableRate, createPublishMedia } from "@/lib/db";
import { planHasFeature, planRequiredBody } from "@/lib/plans";
import { convertHeicToJpeg, HeicConvertError } from "@/lib/heicConvert";
import {
  inspectImage,
  MAX_IMAGE_BYTES,
  stripImageMetadata,
} from "@/lib/imageSafety";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { readFormDataCapped } from "@/lib/http";

const MIME: Record<string, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Upload a photo from the owner's phone for an Instagram post.
 * JPG/PNG/WebP are stored after metadata (EXIF/GPS) stripping; iPhone
 * HEIC/HEIF is converted to JPEG on this server (never sent elsewhere).
 * The real format is sniffed from magic bytes — the declared MIME type
 * and filename are ignored.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) {
    return NextResponse.json({ error: "demo", message: "Demo workspaces cannot upload publish photos." }, { status: 403 });
  }
  // Publish photos only serve direct publishing: free accounts cannot
  // fill the shared disk, and uploads get a durable daily ceiling.
  if (!planHasFeature(user.plan, "direct_publishing")) {
    return NextResponse.json(planRequiredBody("direct_publishing"), { status: 403 });
  }
  if (!claimDurableRate(`publish-media-day:${user.id}`, 50, 24 * 60 * 60 * 1000)) {
    return rateLimitResponse(3600);
  }
  const limited = checkRateLimit(`publish-media:${user.id}`, 30, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const form = await readFormDataCapped(req); if(form && [...form.values()].filter(v=>v instanceof File).length>1) return NextResponse.json({error:"photo_too_large"}, {status:413});
  const file = form?.get("photo");
  if (!(file instanceof File)) return NextResponse.json({ error: "photo_required" }, { status: 400 });
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "photo_too_large", message: "Photo must be under 8 MB." }, { status: 400 });
  }
  const raw = Buffer.from(await file.arrayBuffer());
  const info = inspectImage(raw);
  if (!info) {
    return NextResponse.json(
      { error: "photo_type", message: "Use a JPG, PNG, WebP or iPhone HEIC photo under 8 MB." },
      { status: 400 },
    );
  }

  let data: Buffer;
  let mime: string;
  if (info.kind === "heic") {
    try {
      const converted = await convertHeicToJpeg(raw, 2048);
      data = converted.data;
      mime = "image/jpeg";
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
  } else {
    const stripped = stripImageMetadata(raw, info.kind);
    if (!stripped) {
      return NextResponse.json(
        { error: "photo_type", message: "That file is not a valid photo." },
        { status: 400 },
      );
    }
    data = stripped;
    mime = MIME[info.kind];
  }

  const id = randomUUID();
  if (!createPublishMedia(user.id, id, mime, data)) {
    return NextResponse.json(
      {
        error: "media_library_full",
        message: "Your photo library is full. Post or remove some photos first.",
      },
      { status: 413 },
    );
  }
  return NextResponse.json({ mediaId: id, converted: info.kind === "heic" }, { status: 201 });
}
