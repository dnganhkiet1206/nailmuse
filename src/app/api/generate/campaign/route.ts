import { NextResponse } from "next/server";
import { aiRequiresVerification } from "@/lib/verification";
import { generateCampaign } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import {
  getProfile,
  getUsage,
  insertContentBatchWithUsage,
  listContent,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { isCampaignChannel, isCampaignType } from "@/lib/options";
import { monthKey, monthlyLimit, planName } from "@/lib/plans";
import {
  acquireGenerationLock,
  checkRateLimit,
  rateLimitResponse,
} from "@/lib/ratelimit";
import type { NewContent } from "@/lib/types";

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

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const campaignType = getStr(body, "campaignType", 40);
  if (!isCampaignType(campaignType)) {
    return NextResponse.json(
      { error: "invalid_type", message: "Please choose a valid campaign type." },
      { status: 400 },
    );
  }

  const channel = getStr(body, "channel", 40);
  if (!isCampaignChannel(channel)) {
    return NextResponse.json(
      { error: "invalid_channel", message: "Please choose a valid channel." },
      { status: 400 },
    );
  }

  const offer = getStr(body, "offer", 200);
  const notes = getStr(body, "notes", 400);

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
    const profile = getProfile(user.id);
    const recent = listContent(user.id, { limit: 12 });
    result = await generateCampaign(
      profile,
      { campaignType, channel, offer, notes },
      { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified), recent },
    );
  } finally {
    releaseLock();
  }

  const items: NewContent[] = [
    {
      kind: "campaign",
      title: result.campaign.title,
      platform: "",
      format: "",
      dayLabel: "",
      hook: result.campaign.headline,
      body: result.campaign.body,
      hashtags: [],
      visualIdea: "",
      cta: result.campaign.cta,
      bestTime: "",
      tips: result.campaign.tips,
      goal: campaignType,
      channel,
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

  const newUsed = getUsage(user.id, month);

  return NextResponse.json({
    campaign: saved[0],
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: newUsed, limit },
  });
}
