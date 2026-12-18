import { NextResponse } from "next/server";
import { aiRequiresVerification } from "@/lib/verification";
import { generateReviewReply } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import {
  getProfile,
  getUsage,
  insertContentBatchWithUsage,
  listContent,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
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

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      {
        error: "invalid_rating",
        message: "Star rating must be a whole number from 1 to 5.",
      },
      { status: 400 },
    );
  }

  const reviewerName = getStr(body, "reviewerName", 60);
  const rawReview =
    typeof body.reviewText === "string" ? body.reviewText.trim() : "";
  if (rawReview.length < 5 || rawReview.length > 1200) {
    return NextResponse.json(
      {
        error: "invalid_review",
        message: "Please paste the review text (5–1200 characters).",
      },
      { status: 400 },
    );
  }
  const reviewText = rawReview;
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
    result = await generateReviewReply(
      profile,
      { rating, reviewerName, reviewText, notes },
      { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified), recent },
    );
  } finally {
    releaseLock();
  }

  const items: NewContent[] = [
    {
      kind: "reply",
      title: `${rating}-star review reply`,
      platform: "Google review",
      format: "",
      dayLabel: "",
      hook: reviewerName ? `Reply to ${reviewerName}` : "Reply to Google review",
      body: result.reply.reply,
      hashtags: [],
      visualIdea: "",
      cta: "Copy & post on Google",
      bestTime: "",
      tips: [],
      goal: "review_reply",
      channel: "Google",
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
    reply: saved[0],
    source: result.source,
    notice: result.notice ?? null,
    usage: { used: newUsed, limit },
  });
}
