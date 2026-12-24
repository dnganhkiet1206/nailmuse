import { NextResponse } from "next/server";
import { planName } from "@/lib/plans";
import {
  checkGenerationBudget,
  requireGenerateUser,
} from "@/lib/generateGuard";
import { generateRescueBundle } from "@/lib/ai";
import { getProfile, getUsage, insertContentBatchWithUsage } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import type { NewContent } from "@/lib/types";

export async function POST(req: Request) {
  const auth = await requireGenerateUser();
  if (auth.response) return auth.response;
  const user = auth.user;

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  const when = getStr(body, "when", 80).trim();
  if (when.length < 3) {
    return NextResponse.json(
      { error: "invalid_when", message: "Tell us when the chairs are open, e.g. today 2–5pm." },
      { status: 400 },
    );
  }
  const service = getStr(body, "service", 80).trim();
  const incentive = getStr(body, "incentive", 120).trim();

  const budget = checkGenerationBudget(user);
  if (budget.response) return budget.response;
  const { month, limit, allowAi, aiFree, releaseLock } = budget;
  let result;
  try {
    result = await generateRescueBundle(
      getProfile(user.id),
      { when, service, incentive },
      { allowAi, aiFree },
    );
  } finally {
    releaseLock();
  }

  const b = result.bundle;
  const items: NewContent[] = [
    {
      kind: "post", title: "Fill-my-chair post", platform: "Instagram",
      format: "Single image", dayLabel: "", hook: b.post.hook, body: b.post.body,
      hashtags: b.post.hashtags, visualIdea: "Photo of an open chair / fresh set",
      cta: "Copy & post now", bestTime: "Right away", tips: [],
      goal: "fill_chair", channel: "Instagram", source: result.source,
    },
    {
      kind: "campaign", title: "Fill-my-chair SMS", platform: "", format: "",
      dayLabel: "", hook: `Open chairs ${when}`, body: b.sms, hashtags: [],
      visualIdea: "", cta: "Copy & text opted-in clients", bestTime: "Right away",
      tips: ["Only text clients who opted in."], goal: "fill_chair",
      channel: "SMS", source: result.source,
    },
    {
      kind: "post", title: "Fill-my-chair story", platform: "Instagram",
      format: "Story", dayLabel: "", hook: b.story.split("\n")[0] ?? b.story,
      body: b.story, hashtags: [], visualIdea: "Story with booking link sticker",
      cta: "Copy & post to story", bestTime: "Right away", tips: [],
      goal: "fill_chair", channel: "Instagram", source: result.source,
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
