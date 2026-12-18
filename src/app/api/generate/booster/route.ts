import { NextResponse } from "next/server";
import { generateReviewBooster } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, getUsage, insertContentBatchWithUsage } from "@/lib/db";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import {
  acquireGenerationLock,
  checkRateLimit,
  rateLimitResponse,
} from "@/lib/ratelimit";
import type { NewContent } from "@/lib/types";
import { aiRequiresVerification } from "@/lib/verification";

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
      { error: "generation_in_progress", message: "A generation is already running. Wait for it to finish." },
      { status: 409 },
    );
  }
  let result;
  try {
    result = await generateReviewBooster(getProfile(user.id), {
      allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified),
    });
  } finally {
    releaseLock();
  }

  const k = result.kit;
  const items: NewContent[] = [
    {
      kind: "campaign", title: "Review counter card", platform: "", format: "",
      dayLabel: "", hook: "Love your nails?", body: k.counterCard, hashtags: [],
      visualIdea: "Print with your Google review QR code", cta: "Copy & print for the counter",
      bestTime: "", tips: ["Ask every client the same way — never offer anything in exchange for a review."],
      goal: "review_booster", channel: "In salon", source: result.source,
    },
    {
      kind: "campaign", title: "Review request SMS", platform: "", format: "",
      dayLabel: "", hook: "Thank-you text", body: k.sms, hashtags: [],
      visualIdea: "", cta: "Copy & text opted-in clients", bestTime: "Same evening",
      tips: ["Only text clients who opted in."], goal: "review_booster",
      channel: "SMS", source: result.source,
    },
    {
      kind: "post", title: "Thank-you post", platform: "Instagram",
      format: "Single image", dayLabel: "", hook: k.thankYouPost.hook,
      body: k.thankYouPost.body, hashtags: k.thankYouPost.hashtags,
      visualIdea: "Team photo or a favorite recent set", cta: "Copy & post",
      bestTime: "", tips: [], goal: "review_booster", channel: "Instagram",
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
    items: saved,
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: getUsage(user.id, month), limit },
  });
}
