import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createPublishJob,
  getConnectedAccountSecret,
  getContent,
  listPublishJobs,
} from "@/lib/db";
import { captionWithTags } from "@/lib/format";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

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
  if (!text && contentItemId) {
    const item = getContent(user.id, contentItemId);
    if (!item) return NextResponse.json({ error: "content_not_found" }, { status: 404 });
    text =
      item.kind === "post"
        ? [item.hook, captionWithTags(item.body, item.hashtags)].filter(Boolean).join("\n\n")
        : item.body;
  }
  if (!text.trim()) {
    return NextResponse.json({ error: "empty_body" }, { status: 400 });
  }

  const mediaUrl = getStr(body, "mediaUrl", 1000);
  if (mediaUrl) {
    try {
      const parsed = new URL(mediaUrl);
      if (parsed.protocol !== "https:") throw new Error("https only");
    } catch {
      return NextResponse.json(
        { error: "invalid_media_url", message: "Image URL must be https." },
        { status: 400 },
      );
    }
  }
  if (secret.account.channel === "instagram" && !mediaUrl) {
    return NextResponse.json(
      {
        error: "media_required",
        message: "Instagram needs a photo. Add a public https image URL.",
      },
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
    scheduledAt = when.toISOString();
  }

  const job = createPublishJob(user.id, {
    contentItemId,
    accountId,
    channel: secret.account.channel,
    body: text.trim(),
    mediaUrl,
    scheduledAt,
  });
  return NextResponse.json({ job }, { status: 201 });
}
