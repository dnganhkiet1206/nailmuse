import { NextResponse } from "next/server";
import { planName } from "@/lib/plans";
import {
  checkGenerationBudget,
  requireGenerateUser,
} from "@/lib/generateGuard";
import { generatePhotoCaption } from "@/lib/ai";
import { getProfile, getUsage, insertContentBatchWithUsage } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import type { NewContent } from "@/lib/types";
import { inspectImage, stripImageMetadata } from "@/lib/imageSafety";

// Client resizes to max 1024px JPEG before upload; cap the data URL so a
// photo request cannot become a storage/bandwidth abuse vector. The image
// itself is never stored — only the written caption is saved.
const MAX_IMAGE_DATA_URL = 900_000;
const IMAGE_DATA_URL_RE =
  /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

export async function POST(req: Request) {
  const auth = await requireGenerateUser();
  if (auth.response) return auth.response;
  const user = auth.user;

  const body = await readJsonObject(req, 1_100_000);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const rawDataUrl =
    typeof body.imageDataUrl === "string" ? body.imageDataUrl : "";
  const match =
    rawDataUrl.length <= MAX_IMAGE_DATA_URL
      ? rawDataUrl.match(IMAGE_DATA_URL_RE)
      : null;
  // Never trust the declared type: sniff magic bytes, cap dimensions, and
  // strip EXIF/GPS before the photo leaves for the AI provider. HEIC photos
  // arrive here already converted by /api/generate/photo/convert.
  const bytes = match ? Buffer.from(match[2], "base64") : null;
  const info = bytes ? inspectImage(bytes) : null;
  const stripped =
    bytes && info && info.kind === match?.[1] && info.width <= 2048 && info.height <= 2048
      ? stripImageMetadata(bytes, info.kind)
      : null;
  if (!match || !info || !stripped) {
    return NextResponse.json(
      {
        error: "invalid_image",
        message: "Please choose a JPG, PNG, WebP or iPhone HEIC photo of the finished set.",
      },
      { status: 400 },
    );
  }
  const imageDataUrl = `data:image/${info.kind};base64,${stripped.toString("base64")}`;
  const note = getStr(body, "note", 300);

  const budget = checkGenerationBudget(user);
  if (budget.response) return budget.response;
  const { month, limit, allowAi, aiFree, releaseLock } = budget;
  let result;
  try {
    result = await generatePhotoCaption(
      getProfile(user.id),
      { imageDataUrl, note },
      { allowAi, aiFree },
    );
  } finally {
    releaseLock();
  }

  const items: NewContent[] = [
    {
      kind: "post",
      title: "Photo caption",
      platform: "Instagram",
      format: "Single image",
      dayLabel: "",
      hook: result.post.hook,
      body: result.post.caption,
      hashtags: result.post.hashtags,
      visualIdea: "Your uploaded photo of the finished set",
      cta: "Copy & post with your photo",
      bestTime: "",
      tips: [],
      goal: "photo_caption",
      channel: "Instagram",
      source: result.source,
    },
  ];

  const saved = insertContentBatchWithUsage(user.id, items, month, limit);
  if (!saved) {
    return NextResponse.json(
      {
        error: "limit_reached",
        message: `You've used all ${limit} generations this month on the ${planName(user.plan)} plan. Upgrade to keep creating.`,
        usage: { used: limit, limit },
      },
      { status: 402 },
    );
  }

  return NextResponse.json({
    post: saved[0],
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: getUsage(user.id, month), limit },
  });
}
