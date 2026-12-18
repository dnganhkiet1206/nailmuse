import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  deleteContent,
  getContent,
  updateContent,
  updateContentFeedback,
  updateContentStatus,
  type ContentEdits,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { isFeedback, type FeedbackValue } from "@/lib/options";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import type { ContentStatus } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

async function parseId(ctx: Params): Promise<number | null> {
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function normalizeHashtags(raw: unknown): string[] | null {
  let values: string[] = [];
  if (Array.isArray(raw)) {
    values = raw.filter((v): v is string => typeof v === "string");
  } else if (typeof raw === "string") {
    values = raw.split(/[\s,]+/);
  } else {
    return null;
  }
  const tags = values
    .map((tag) => tag.trim().replace(/^#+/, "").replace(/[^a-zA-Z0-9_]/g, ""))
    .filter(Boolean)
    .map((tag) => `#${tag.slice(0, 40)}`);
  return Array.from(new Set(tags)).slice(0, 12);
}

export async function PATCH(req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const id = await parseId(ctx);
  if (!id) {
    return NextResponse.json(
      { error: "invalid_id", message: "Invalid item id." },
      { status: 400 },
    );
  }

  const limited = checkRateLimit(`edit:${user.id}`, 120, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  const hasStatus = "status" in body;
  const hasFeedback = "feedback" in body;
  if (!hasStatus && !hasFeedback) {
    return NextResponse.json(
      { error: "invalid_request", message: "Send a status or feedback value." },
      { status: 400 },
    );
  }

  let nextStatus: ContentStatus | null = null;
  if (hasStatus) {
    const status = getStr(body, "status", 20);
    if (status !== "new" && status !== "used") {
      return NextResponse.json(
        { error: "invalid_status", message: "Status must be 'new' or 'used'." },
        { status: 400 },
      );
    }
    nextStatus = status;
  }

  let nextFeedback: FeedbackValue | null = null;
  if (hasFeedback) {
    const feedback = getStr(body, "feedback", 20);
    if (!isFeedback(feedback)) {
      return NextResponse.json(
        {
          error: "invalid_feedback",
          message: "Feedback must be 'yes', 'edit', or 'no'.",
        },
        { status: 400 },
      );
    }
    nextFeedback = feedback;
  }

  const existing = getContent(user.id, id);
  if (!existing) {
    return NextResponse.json(
      { error: "not_found", message: "Item not found." },
      { status: 404 },
    );
  }

  let ok = true;
  if (nextStatus !== null) {
    ok = updateContentStatus(user.id, id, nextStatus) && ok;
  }
  if (nextFeedback !== null) {
    ok = updateContentFeedback(user.id, id, nextFeedback) && ok;
  }
  if (!ok) {
    return NextResponse.json(
      { error: "not_found", message: "Item not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const id = await parseId(ctx);
  if (!id) {
    return NextResponse.json(
      { error: "invalid_id", message: "Invalid item id." },
      { status: 400 },
    );
  }

  const limited = checkRateLimit(`edit:${user.id}`, 120, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const existing = getContent(user.id, id);
  if (!existing) {
    return NextResponse.json(
      { error: "not_found", message: "Item not found." },
      { status: 404 },
    );
  }

  const hook = getStr(body, "hook", 200);
  const bodyText = getStr(body, "body", 4000);
  if (!hook) {
    return NextResponse.json(
      { error: "invalid_hook", message: "The headline or subject can’t be empty." },
      { status: 400 },
    );
  }
  if (!bodyText) {
    return NextResponse.json(
      { error: "invalid_body", message: "The message can’t be empty." },
      { status: 400 },
    );
  }

  const edits: ContentEdits = {
    hook,
    body: bodyText,
    cta: getStr(body, "cta", 160),
  };

  if (existing.kind === "post") {
    const visualIdea = getStr(body, "visualIdea", 400);
    const bestTime = getStr(body, "bestTime", 40);
    const hashtags = normalizeHashtags(body.hashtags);
    if (hashtags === null) {
      return NextResponse.json(
        { error: "invalid_hashtags", message: "Hashtags must be a list or text." },
        { status: 400 },
      );
    }
    edits.visualIdea = visualIdea;
    edits.bestTime = bestTime;
    edits.hashtags = hashtags;
  } else if ("title" in body) {
    edits.title = getStr(body, "title", 120);
  }

  const item = updateContent(user.id, id, edits);
  if (!item) {
    return NextResponse.json(
      { error: "not_found", message: "Item not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(request: Request, ctx: Params) {
  void request;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const id = await parseId(ctx);
  if (!id) {
    return NextResponse.json(
      { error: "invalid_id", message: "Invalid item id." },
      { status: 400 },
    );
  }

  const limited = checkRateLimit(`edit:${user.id}`, 120, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const ok = deleteContent(user.id, id);
  if (!ok) {
    return NextResponse.json(
      { error: "not_found", message: "Item not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}
