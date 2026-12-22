import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  approveAllPendingJobs, createPublishJob, getAutomationRule,
  hasPublishJobFor, listConnectedAccounts, listContent, setAutomationRule,
} from "@/lib/db";
import { captionWithTags } from "@/lib/format";
import { readJsonObject } from "@/lib/http";

/** Automation rule: owner approves the rule once; jobs still cancellable. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ rule: getAutomationRule(user.id) });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) return NextResponse.json({ error: "demo" }, { status: 403 });
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const current = getAutomationRule(user.id);
  const enabled = body.enabled === true;
  const autoApprove = enabled && body.autoApprove === true;
  // Consent first: turning automation or auto-posting on requires the
  // owner's explicit agreement, recorded once with a timestamp.
  const turningOn = (enabled && !current.enabled) || (autoApprove && !current.autoApprove);
  if (turningOn && !current.consentAt && body.consent !== true) {
    return NextResponse.json({ error: "consent_required", message: "Please confirm you agree to let Polisha post to your connected channels first." }, { status: 400 });
  }
  if (enabled && !listConnectedAccounts(user.id).some((a) => a.status === "connected")) {
    return NextResponse.json({ error: "no_account", message: "Connect Facebook, Instagram or Google first — automation needs a channel you granted." }, { status: 400 });
  }
  const rule = setAutomationRule(user.id, {
    enabled,
    autoApprove,
    hour: Number(body.hour ?? current.hour),
    confirmLeadHours: Number(body.confirmLeadHours ?? current.confirmLeadHours),
    timeZone: typeof body.timeZone === "string" ? body.timeZone : current.timeZone,
    consentAt: body.consent === true ? new Date().toISOString() : current.consentAt,
  });
  return NextResponse.json({ rule });
}

/** One tap: queue this week's posts, or approve the whole queue. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) return NextResponse.json({ error: "demo" }, { status: 403 });
  const body = await readJsonObject(req);
  if (body?.action === "approve_all") {
    return NextResponse.json({ approved: approveAllPendingJobs(user.id) });
  }
  const rule = getAutomationRule(user.id);
  const accounts = listConnectedAccounts(user.id).filter(
    (a) => a.status === "connected" && a.channel !== "instagram",
  );
  if (!accounts.length) {
    return NextResponse.json({ error: "no_account", message: "Connect Facebook or Google first." }, { status: 400 });
  }
  const posts = listContent(user.id, { limit: 30 }).filter((i) => i.kind === "post").slice(0, 7).reverse(); // Day 1 first
  if (!posts.length) {
    return NextResponse.json({ error: "no_posts", message: "Create this week's posts first." }, { status: 400 });
  }
  let queued = 0;
  const tz = rule.timeZone || "America/Chicago";
  posts.forEach((post, day) => {
    const when = zonedHourUtc(day + 1, rule.hour, tz);
    for (const account of accounts) {
      if (hasPublishJobFor(user.id, post.id, account.id)) continue;
      createPublishJob(user.id, {
        contentItemId: post.id,
        accountId: account.id,
        channel: account.channel,
        body: [post.hook, captionWithTags(post.body, post.hashtags)].filter(Boolean).join("\n\n"),
        mediaUrl: "",
        scheduledAt: when.toISOString(),
        status: rule.enabled && rule.autoApprove ? "approved" : "pending_approval",
      });
      queued += 1;
    }
  });
  const igConnected = listConnectedAccounts(user.id).some((a) => a.status === "connected" && a.channel === "instagram");
  return NextResponse.json({ queued, autoApproved: rule.enabled && rule.autoApprove, note: igConnected ? "Instagram needs a photo per post, so it is not auto-queued — post those from Library." : undefined });
}

/** UTC instant for `hour`:00 in the salon timezone, `daysAhead` from today there. */
function zonedHourUtc(daysAhead: number, hour: number, timeZone: string): Date {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (k: string) => Number(parts.find((x) => x.type === k)?.value ?? 0);
  const base = Date.UTC(get("year"), get("month") - 1, get("day") + daysAhead, hour, 0, 0);
  // Offset of the zone at that date: format base in zone, diff vs UTC.
  const zoned = new Date(new Date(base).toLocaleString("en-US", { timeZone }));
  const offset = zoned.getTime() - base;
  return new Date(base - offset);
}
