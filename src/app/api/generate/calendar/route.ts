import { NextResponse } from "next/server";
import { planName } from "@/lib/plans";
import {
  checkGenerationBudget,
  requireGenerateUser,
} from "@/lib/generateGuard";
import { generateCalendar } from "@/lib/ai";
import {
  getProfile,
  getUsage,
  insertContentBatchWithUsage,
  listContent,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { isGoal, isPlatform, isTone, type Platform } from "@/lib/options";
import { isIsoDate } from "@/lib/dates";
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

  const goalRaw = getStr(body, "goal", 40);
  if (!isGoal(goalRaw)) {
    return NextResponse.json(
      { error: "invalid_goal", message: "Please choose a valid goal." },
      { status: 400 },
    );
  }

  const rawPlatforms = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms: Platform[] = [];
  for (const value of rawPlatforms) {
    if (typeof value === "string" && isPlatform(value) && !platforms.includes(value)) {
      platforms.push(value);
    }
  }
  if (platforms.length === 0) {
    return NextResponse.json(
      { error: "invalid_platforms", message: "Pick at least one platform." },
      { status: 400 },
    );
  }

  const days = Number(body.days);
  if (!Number.isInteger(days) || days < 1 || days > 14) {
    return NextResponse.json(
      { error: "invalid_days", message: "Days must be between 1 and 14." },
      { status: 400 },
    );
  }

  const startDateRaw = getStr(body, "startDate", 10);
  if (startDateRaw && !isIsoDate(startDateRaw)) {
    return NextResponse.json(
      { error: "invalid_date", message: "Start date must be a valid date." },
      { status: 400 },
    );
  }
  const startDate = startDateRaw || undefined;

  const notes = getStr(body, "notes", 400);
  const toneRaw = getStr(body, "tone", 20);
  const toneOverride = isTone(toneRaw) ? toneRaw : null;
  const budget = checkGenerationBudget(user);
  if (budget.response) return budget.response;
  const { month, limit, allowAi, aiFree, releaseLock } = budget;
  let result;
  try {
    const baseProfile = getProfile(user.id);
    const profile = toneOverride
      ? { ...baseProfile, tone: toneOverride }
      : baseProfile;
    const recent = listContent(user.id, { limit: 12 });
    // Demo workspaces always use templates: no AI cost for anonymous use.
    result = await generateCalendar(
      profile,
      { goal: goalRaw, platforms, days, notes, startDate },
      { allowAi, aiFree, recent },
    );
  } finally {
    releaseLock();
  }

  const items: NewContent[] = result.posts.map((post) => ({
    kind: "post",
    title: "",
    platform: post.platform,
    format: post.format,
    dayLabel: post.day,
    hook: post.hook,
    body: post.caption,
    hashtags: post.hashtags,
    visualIdea: post.visualIdea,
    cta: post.cta,
    bestTime: post.bestTime,
    tips: [],
    goal: goalRaw,
    channel: "",
    source: result.source,
  }));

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
    posts: saved,
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: newUsed, limit },
  });
}
