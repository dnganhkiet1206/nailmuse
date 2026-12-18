import { NextResponse } from "next/server";
import { generateVariation } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import {
  getContent,
  getProfile,
  getUsage,
  insertContentBatchWithUsage,
} from "@/lib/db";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import {
  acquireGenerationLock,
  checkRateLimit,
  rateLimitResponse,
} from "@/lib/ratelimit";
import type { NewContent } from "@/lib/types";
import { aiRequiresVerification } from "@/lib/verification";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }
  const burst = checkRateLimit(`gen:${user.id}`, 25, 5 * 60 * 1000);
  if (!burst.ok) return rateLimitResponse(burst.retryAfterSec);

  const { id } = await params;
  const contentId = Number(id);
  if (!Number.isInteger(contentId) || contentId <= 0) {
    return NextResponse.json(
      { error: "not_found", message: "That item was not found." },
      { status: 404 },
    );
  }
  const original = getContent(user.id, contentId);
  if (!original) {
    return NextResponse.json(
      { error: "not_found", message: "That item was not found." },
      { status: 404 },
    );
  }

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
    result = await generateVariation(
      getProfile(user.id),
      {
        kind: original.kind,
        hook: original.hook,
        body: original.body,
        hashtags: original.hashtags,
      },
      { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified) },
    );
  } finally {
    releaseLock();
  }

  const items: NewContent[] = [
    {
      kind: original.kind,
      title: original.title,
      platform: original.platform,
      format: original.format,
      dayLabel: original.dayLabel,
      hook: result.variation.hook,
      body: result.variation.body,
      hashtags: result.variation.hashtags,
      visualIdea: original.visualIdea,
      cta: original.cta,
      bestTime: original.bestTime,
      tips: original.tips,
      goal: original.goal,
      channel: original.channel,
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
    item: saved[0],
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: getUsage(user.id, month), limit },
  });
}
