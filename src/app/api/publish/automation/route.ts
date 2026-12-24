import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  queuePostsForAccounts,
  selectQueueWeekPosts,
  selectAutomationAccounts,
} from "@/lib/autoWeekly";
import {
  approvePendingJobs,
  countAvailablePublishMedia,
  getAutomationRule,
  listConnectedAccounts,
  listContent,
  latestConsentAction,
  recordConsentEvent,
  setAutomationRule,
} from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import type { ConnectedAccount } from "@/lib/publishing";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { planHasFeature, planRequiredBody } from "@/lib/plans";

/**
 * Automation rule: owner approves the rule once; jobs still cancellable.
 * The owner picks which connected Page/Instagram/Google location automation
 * posts to (defaultAccountIds; empty = all connected). The same selection
 * drives the cron auto-generated week and the manual 1-tap queue-week.
 */

function parseAccountIds(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const ids = value.filter(
    (v): v is number => Number.isInteger(v) && (v as number) > 0,
  );
  if (ids.length !== value.length || ids.length > 20) return null;
  return [...new Set(ids)];
}

/** Every chosen id must be a channel this owner connected (pending
 * selection does not count) — never others'. */
function ownsAll(accounts: ConnectedAccount[], ids: number[]): boolean {
  const owned = new Set(
    accounts.filter((a) => a.status === "connected").map((a) => a.id),
  );
  return ids.every((id) => owned.has(id));
}

function automationStatus(userId: number) {
  const rule = getAutomationRule(userId);
  const accounts = listConnectedAccounts(userId);
  const selected = selectAutomationAccounts(accounts, rule.defaultAccountIds);
  const mediaAvailable = countAvailablePublishMedia(userId, new Date().toISOString());
  const instagramSelected = selected.some((a) => a.channel === "instagram");
  return {
    rule,
    mediaAvailable,
    instagramSelected,
    // Clear, visible reason Instagram would be skipped — never silent.
    instagramNeedsPhoto: instagramSelected && mediaAvailable === 0,
    selectedAccountIds: selected.map((a) => a.id),
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(automationStatus(user.id));
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) return NextResponse.json({ error: "demo" }, { status: 403 });
  const limited = checkRateLimit(`automation:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const current = getAutomationRule(user.id);
  const accounts = listConnectedAccounts(user.id);
  let defaultAccountIds = current.defaultAccountIds;
  if ("defaultAccountIds" in body) {
    const parsed = parseAccountIds(body.defaultAccountIds);
    if (!parsed || !ownsAll(accounts, parsed)) {
      return NextResponse.json(
        { error: "invalid_accounts", message: "Pick channels you connected to this salon." },
        { status: 400 },
      );
    }
    defaultAccountIds = parsed;
  }
  const enabled = body.enabled === true;
  const autoApprove = enabled && body.autoApprove === true;
  if (enabled && !planHasFeature(user.plan, "auto_weekly")) {
    return NextResponse.json(planRequiredBody("auto_weekly"), { status: 403 });
  }
  if (autoApprove && !planHasFeature(user.plan, "auto_approve")) {
    return NextResponse.json(planRequiredBody("auto_approve"), { status: 403 });
  }
  // Consent is domain-separated and enforced server-side:
  // owner_scheduled (automation + email-confirm-before-post) and
  // owner_autonomous (auto-post without asking) are separate grants.
  // Legacy `consent: true` only ever satisfies owner_scheduled.
  const scheduledConsent =
    body.consentScheduled === true || body.consent === true;
  const autonomousConsent = body.consentAutonomous === true;
  const scheduledRevoked =
    latestConsentAction(user.id, "owner_scheduled") === "revoked";
  if (
    enabled && !current.enabled && !scheduledConsent &&
    (!current.consentAt || scheduledRevoked)
  ) {
    return NextResponse.json({ error: "consent_required", domain: "owner_scheduled", message: "Please confirm you agree to let Polisha queue scheduled posts to your connected channels first." }, { status: 400 });
  }
  const widening = autoApprove && current.autoApprove && defaultAccountIds.some((id)=>!current.defaultAccountIds.includes(id));
  if (((autoApprove && !current.autoApprove) || widening) && !autonomousConsent) {
    return NextResponse.json({ error: "consent_required", domain: "owner_autonomous", message: "Auto-posting without asking needs its own explicit agreement." }, { status: 400 });
  }
  if (
    enabled &&
    !selectAutomationAccounts(accounts, defaultAccountIds).length
  ) {
    return NextResponse.json({ error: "no_account", message: "Connect Facebook, Instagram or Google first — automation needs a channel you granted." }, { status: 400 });
  }
  setAutomationRule(user.id, {
    enabled,
    autoApprove,
    hour: Number(body.hour ?? current.hour),
    confirmLeadHours: Number(body.confirmLeadHours ?? current.confirmLeadHours),
    timeZone: typeof body.timeZone === "string" ? body.timeZone : current.timeZone,
    consentAt: scheduledConsent ? new Date().toISOString() : current.consentAt,
    defaultAccountIds,
  });
  if (enabled && !current.enabled && scheduledConsent) {
    recordConsentEvent({
      userId: user.id, domain: "owner_scheduled", action: "granted",
      source: "automation_settings",
    });
  }
  if (!enabled && current.enabled) {
    recordConsentEvent({
      userId: user.id, domain: "owner_scheduled", action: "revoked",
      source: "automation_settings",
    });
  }
  if (autoApprove && (!current.autoApprove || widening) && autonomousConsent) {
    recordConsentEvent({
      userId: user.id, domain: "owner_autonomous", action: "granted",
      source: "automation_settings",
    });
  }
  if (!autoApprove && current.autoApprove) {
    recordConsentEvent({
      userId: user.id, domain: "owner_autonomous", action: "revoked",
      source: "automation_settings",
    });
  }
  return NextResponse.json(automationStatus(user.id));
}

/** One tap: queue this week's posts, or approve the whole queue. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) return NextResponse.json({ error: "demo" }, { status: 403 });
  const limited = checkRateLimit(`automation:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  // Rechecked here, not only when the rule was saved: downgrade/trial-end
  // stops queueing and bulk approval until the owner upgrades again.
  if (!planHasFeature(user.plan, "direct_publishing")) {
    return NextResponse.json(planRequiredBody("direct_publishing"), { status: 403 });
  }
  if (body?.action === "approve_all") {
    const jobIds = Array.isArray(body.jobIds)
      ? body.jobIds.map(Number).filter((id) => Number.isInteger(id) && id > 0)
      : [];
    if (body.confirm !== true || !jobIds.length) {
      return NextResponse.json(
        { error: "confirm_required", message: "Preview the queue and confirm exactly which posts to approve." },
        { status: 400 },
      );
    }
    return NextResponse.json({ approved: approvePendingJobs(user.id, jobIds) });
  }
  const rule = getAutomationRule(user.id);
  const accounts = listConnectedAccounts(user.id);
  // Per-queue channel choice from the UI wins; otherwise the saved default.
  let override: number[] | null = null;
  if (body && "accountIds" in body) {
    override = parseAccountIds(body.accountIds);
    if (!override || !override.length || !ownsAll(accounts, override)) {
      return NextResponse.json(
        { error: "invalid_accounts", message: "Pick at least one channel you connected." },
        { status: 400 },
      );
    }
  }
  const selected = selectAutomationAccounts(accounts, rule.defaultAccountIds, override);
  if (!selected.length) {
    return NextResponse.json({ error: "no_account", message: "Connect Facebook, Instagram or Google first." }, { status: 400 });
  }
  const posts = selectQueueWeekPosts(listContent(user.id, { limit: 500 }));
  if (!posts.length) {
    return NextResponse.json({ error: "no_posts", message: "Create this week's posts first." }, { status: 400 });
  }
  const result = queuePostsForAccounts(user.id, posts, selected, rule, new Date());
  return NextResponse.json({
    queued: result.queued,
    igSkipped: result.igSkipped,
    autoApproved: result.autoApproved,
    accountIds: selected.map((a) => a.id),
    note:
      result.igSkipped > 0
        ? `Instagram skipped ${result.igSkipped} post(s): no photo left in your media library. Add photos in Settings → Automation.`
        : undefined,
  });
}
