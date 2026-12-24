import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createPublishJob,
  getConnectedAccountSecret,
  getContent,
  getPublishMedia,
  listPublishJobs,
} from "@/lib/db";
import { contentToText } from "@/lib/format";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { planHasFeature, planRequiredBody } from "@/lib/plans";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ jobs: listPublishJobs(user.id) });
}

/**
 * Create a publish job. It always starts as pending_approval — creating a
 * job never posts anything; the owner approves it in the queue.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limited = checkRateLimit(`publish:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const accountId = Number(body.accountId);
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json({ error: "invalid_account" }, { status: 400 });
  }
  if (!planHasFeature(user.plan, "direct_publishing")) {
    return NextResponse.json(planRequiredBody("direct_publishing"), { status: 403 });
  }
  const secret = getConnectedAccountSecret(user.id, accountId);
  if (!secret || secret.account.status !== "connected") {
    return NextResponse.json(
      { error: "account_not_connected", message: "Connect the account first." },
      { status: 400 },
    );
  }

  const contentItemIdRaw = Number(body.contentItemId);
  const contentItemId =
    Number.isInteger(contentItemIdRaw) && contentItemIdRaw > 0
      ? contentItemIdRaw
      : null;
  let text = getStr(body, "body", 5000);
  if (contentItemId) {
    const item = getContent(user.id, contentItemId);
    if (!item) return NextResponse.json({ error: "content_not_found" }, { status: 404 });
    if (item.kind !== "post" || item.platform === "TikTok") {
      return NextResponse.json(
        {
          error: "not_publishable",
          message: "Only public posts can be published here. SMS, email, DM and review replies stay copy-and-send.",
        },
        { status: 400 },
      );
    }
    if (!text) text = contentToText(item);
  }
  if (!text.trim()) {
    return NextResponse.json({ error: "empty_body" }, { status: 400 });
  }

  const mediaId = getStr(body, "mediaId", 64);
  if (mediaId) {
    const media = getPublishMedia(mediaId);
    if (!media || media.userId !== user.id) {
      return NextResponse.json({ error: "media_not_found" }, { status: 404 });
    }
    if (secret.account.channel === "instagram" && media.mime !== "image/jpeg") {
      return NextResponse.json({ error: "photo_must_be_jpeg", message: "Instagram only accepts JPG photos. Please upload a JPG." }, { status: 400 });
    }
  }
  const mediaUrl = getStr(body, "mediaUrl", 1000);
  if (mediaUrl) {
    try {
      const parsed = new URL(mediaUrl);
      if (parsed.protocol !== "https:") throw new Error("https only");
      const host = parsed.hostname.toLowerCase();
      if (
        host === "localhost" || host.endsWith(".local") ||
        /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")
      ) throw new Error("public host only");
    } catch {
      return NextResponse.json(
        { error: "invalid_media_url", message: "Image URL must be https." },
        { status: 400 },
      );
    }
  }
  if (secret.account.channel === "instagram" && !mediaUrl && !mediaId) {
    return NextResponse.json(
      {
        error: "media_required",
        message: "Instagram needs a photo. Upload one or add a public https image URL.",
      },
      { status: 400 },
    );
  }

  const captionLimit = secret.account.channel === "instagram" ? 2200 : secret.account.channel === "google_business" ? 1500 : 5000;
  if (text.trim().length > captionLimit) {
    return NextResponse.json(
      { error: "body_too_long", message: `This channel allows up to ${captionLimit} characters.` },
      { status: 400 },
    );
  }
  const scheduledRaw = getStr(body, "scheduledAt", 40);
  let scheduledAt = "";
  if (scheduledRaw) {
    const when = new Date(scheduledRaw);
    if (Number.isNaN(when.getTime())) {
      return NextResponse.json({ error: "invalid_schedule" }, { status: 400 });
    }
    if (when.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "invalid_schedule", message: "Choose a future publish time." },
        { status: 400 },
      );
    }
    if (when.getTime() > Date.now() + 366 * 24 * 3600_000) {
      return NextResponse.json({ error: "invalid_schedule", message: "Schedule at most one year ahead." }, { status: 400 });
    }
    scheduledAt = when.toISOString();
  }
  // Double-tap guard: identical queued job in the last 2 minutes returns as-is.
  const duplicate = listPublishJobs(user.id, 20).find(
    (j) => j.accountId === accountId && j.body === text.trim() && j.scheduledAt === scheduledAt &&
      j.mediaId === mediaId && j.mediaUrl === mediaUrl && j.contentItemId === contentItemId &&
      (j.status === "pending_approval" || j.status === "approved") &&
      Date.now() - new Date(j.createdAt).getTime() < 2 * 60_000,
  );
  if (duplicate) return NextResponse.json({ job: duplicate }, { status: 200 });

  const job = createPublishJob(user.id, {
    contentItemId,
    accountId,
    channel: secret.account.channel,
    body: text.trim(),
    mediaUrl,
    scheduledAt,
    mediaId,
  });
  return NextResponse.json({ job }, { status: 201 });
}
