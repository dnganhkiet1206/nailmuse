import { NextResponse } from "next/server";
import { generatePhotoCaption } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, insertContentBatchWithUsage } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import {
  acquireGenerationLock,
  checkRateLimit,
  rateLimitResponse,
} from "@/lib/ratelimit";
import type { NewContent } from "@/lib/types";
import { aiRequiresVerification } from "@/lib/verification";

// Client resizes to max 1024px JPEG before upload; cap the data URL so a
// photo request cannot become a storage/bandwidth abuse vector. The image
// itself is never stored — only the written caption is saved.
const MAX_IMAGE_DATA_URL = 900_000;
const IMAGE_DATA_URL_RE =
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const burst = checkRateLimit(`gen:${user.id}`, 25, 5 * 60 * 1000);
  if (!burst.ok) return rateLimitResponse(burst.retryAfterSec);

  const body = await readJsonObject(req, 1_100_000);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const imageDataUrl =
    typeof body.imageDataUrl === "string" ? body.imageDataUrl : "";
  if (
    imageDataUrl.length > MAX_IMAGE_DATA_URL ||
    !IMAGE_DATA_URL_RE.test(imageDataUrl)
  ) {
    return NextResponse.json(
      {
        error: "invalid_image",
        message: "Please choose a JPG, PNG, or WebP photo of the finished set.",
      },
      { status: 400 },
    );
  }
  const note = getStr(body, "note", 300);

  const month = monthKey();
  const used = getUsage(user.id, month);
  const limit = monthlyLimit(user.plan);
  if (used >= limit) {
    return NextResponse.json(
      {
        error: "limit_reached",
        message: `You've used all ${limit} generations this month on the ${planName(user.plan)} plan. Upgrade to keep creating.`,
        usage: { used, limit },
      },
      { status: 402 },
    );
  }

  const releaseLock = acquireGenerationLock(user.id);
  if (!releaseLock) {
    return NextResponse.json(
      {
        error: "generation_in_progress",
        message: "A generation is already running. Wait for it to finish.",
      },
      { status: 409 },
    );
  }
  let result;
  try {
    result = await generatePhotoCaption(
      getProfile(user.id),
      { imageDataUrl, note },
      { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified) },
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
