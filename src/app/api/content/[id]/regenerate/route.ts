import { NextResponse } from "next/server";
import { planName } from "@/lib/plans";
import {
  checkGenerationBudget,
  requireGenerateUser,
} from "@/lib/generateGuard";
import { generateVariation } from "@/lib/ai";
import {
  getContent,
  getProfile,
  getUsage,
  insertContentBatchWithUsage,
} from "@/lib/db";
import type { NewContent } from "@/lib/types";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireGenerateUser();
  if (auth.response) return auth.response;
  const user = auth.user;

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

  const budget = checkGenerationBudget(user);
  if (budget.response) return budget.response;
  const { month, limit, allowAi, aiFree, releaseLock } = budget;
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
      { allowAi, aiFree },
    );
  } finally {
    releaseLock();
  }

  if (result.variation.body.trim() === original.body.trim() && result.variation.hook.trim() === original.hook.trim()) {
    // No real variation (templates/demo): don't charge a use for a copy.
    return NextResponse.json({
      item: original,
      source: result.source,
      notice: result.notice ?? "A fresh version needs live AI writing — this one is unchanged and no use was charged.",
      usage: { used: getUsage(user.id, month), limit },
      unchanged: true,
    });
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
