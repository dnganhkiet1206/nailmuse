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
  const rule = setAutomationRule(user.id, {
    enabled: body.enabled === true,
    autoApprove: body.autoApprove === true,
    hour: Number(body.hour ?? 10),
    confirmLeadHours: Number(body.confirmLeadHours ?? 2),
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
  const posts = listContent(user.id, { limit: 30 }).filter((i) => i.kind === "post").slice(0, 7);
  if (!posts.length) {
    return NextResponse.json({ error: "no_posts", message: "Create this week's posts first." }, { status: 400 });
  }
  let queued = 0;
  const start = new Date();
  start.setDate(start.getDate() + 1);
  posts.forEach((post, day) => {
    const when = new Date(start);
    when.setDate(start.getDate() + day);
    when.setHours(rule.hour, 0, 0, 0);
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
  return NextResponse.json({ queued, autoApproved: rule.enabled && rule.autoApprove });
}
