import { NextResponse } from "next/server";
import { planName } from "@/lib/plans";
import {
  checkGenerationBudget,
  requireGenerateUser,
} from "@/lib/generateGuard";
import { generateReviewBooster } from "@/lib/ai";
import { getProfile, getUsage, insertContentBatchWithUsage } from "@/lib/db";
import type { NewContent } from "@/lib/types";

export async function POST() {
  const auth = await requireGenerateUser();
  if (auth.response) return auth.response;
  const user = auth.user;

  const budget = checkGenerationBudget(user);
  if (budget.response) return budget.response;
  const { month, limit, allowAi, aiFree, releaseLock } = budget;
  let result;
  try {
    result = await generateReviewBooster(getProfile(user.id), {
      allowAi,
      aiFree,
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
