import { randomUUID } from "node:crypto";
import {
  claimPublishJob,
  cleanupExpiredPublishMedia,
  deletePublishMedia,
  getConnectedAccountSecret,
  getProfile,
  getPublishJob,
  getAutomationRule,
  getUserById,
  heartbeatPublishJob,
  listConnectedAccounts,
  listDuePublishJobs,
  listJobsNeedingConfirm,
  markConfirmSent,
  reclaimStuckPublishJobs,
  recordFunnelEvent,
  sweepPastDueGrace,
  transitionPublishJob,
  updateContentStatus,
  updatePublishJobWithLease,
} from "./db.ts";
import { generateWeeklyForUser, processAutoWeekly } from "./autoWeekly.ts";
import { entitlementsFor, planHasFeature } from "./plans.ts";
import { sendEmail } from "./email.ts";
import {
  decryptToken,
  signConfirmLink,
  isDue,
  MAX_PUBLISH_ATTEMPTS,
  PublishError,
  publishToProvider,
  retryDelayMs,
  signMediaUrl,
  type PublishJob,
  type PublishPhase,
} from "./publishing.ts";

/**
 * Approval gate + runner. A job is created as pending_approval; only the
 * owner's explicit approve action moves it to approved, and only approved
 * due jobs are ever sent to a provider.
 *
 * Concurrency/failure model (P0):
 * - Claim is one CAS UPDATE (due + attempts cap + lease + attempts++).
 * - Every runner write is fenced by the lease token; a runner whose
 *   lease expired and was reclaimed can no longer mutate the job.
 * - IG container id + phase persist before polling/publishing, so a
 *   crash resumes the same container; publish_requested reconciles via
 *   status_code and never re-calls media_publish blindly.
 * - Failures classify rejected / retryable / uncertain; uncertain is
 *   never auto-retried (duplicate-post risk).
 */

export const PUBLISH_LEASE_MS = 5 * 60_000;

function leaseExpiry(from = Date.now()): string {
  return new Date(from + PUBLISH_LEASE_MS).toISOString();
}


/**
 * Plan gate rechecked at approve AND at run time: a trial/downgrade must
 * not keep posting for free from jobs queued while paid. Channel cap is
 * by distinct channel type (Starter 1, Pro 3), earliest connected first;
 * jobs on extra channels pause (never deleted) until upgrade.
 */
export function publishAllowedForChannel(userId: number, channel: string): boolean {
  const user = getUserById(userId);
  if (!user || user.isGuest) return false;
  if (!planHasFeature(user.plan, "direct_publishing")) return false;
  const cap = entitlementsFor(user.plan).publishChannels;
  const channels: string[] = [];
  for (const account of listConnectedAccounts(userId)) {
    if (account.status === "connected" && !channels.includes(account.channel)) {
      channels.push(account.channel);
    }
  }
  return channels.slice(0, cap).includes(channel);
}

export async function approvePublishJob(
  userId: number,
  jobId: number,
): Promise<PublishJob | null> {
  const job = getPublishJob(userId, jobId);
  if (!job) return null;
  if (!publishAllowedForChannel(userId, job.channel)) return job;
  if (
    job.status !== "pending_approval" &&
    job.status !== "failed" &&
    job.status !== "uncertain"
  )
    return job;
  // CAS from the exact states approve is legal in; a concurrent
  // cancel/approve wins and this call becomes a no-op read.
  const moved = transitionPublishJob(
    userId,
    jobId,
    ["pending_approval", "failed", "uncertain"],
    {
      status: "approved",
      error: "",
      attempts: 0,
      // A container that errored/expired must not be resumed; an
      // uncertain publish_requested container is kept so the retry
      // reconciles instead of double-posting.
      ...(job.publishPhase === "container_created" ||
      job.publishPhase === "publish_requested"
        ? {}
        : { providerCreationId: "", publishPhase: "" }),
    },
  );
  if (!moved) return getPublishJob(userId, jobId);
  recordFunnelEvent(userId, "publish_approved");
  // Approving one job is not automation/autonomous consent; the ledger
  // domains are only written by the explicit automation settings flow.
  const approved = getPublishJob(userId, jobId) as PublishJob;
  if (isDue(approved)) {
    await runPublishJob(userId, approved);
    return getPublishJob(userId, jobId);
  }
  return approved;
}

/**
 * Owner reconciliation for an uncertain job: they checked the channel
 * and the post IS live, so close the job as published without ever
 * re-sending it (a blind retry here is exactly how duplicates happen).
 * CAS from uncertain only; any other state is a no-op read, so a
 * concurrent cancel/retry wins and this never resurrects a job.
 */
export function confirmPublishJobLive(
  userId: number,
  jobId: number,
): PublishJob | null {
  const job = getPublishJob(userId, jobId);
  if (!job) return null;
  if (job.status !== "uncertain") return job;
  const moved = transitionPublishJob(userId, jobId, ["uncertain"], {
    status: "published",
    error: "",
    publishedAt: new Date().toISOString(),
  });
  if (!moved) return getPublishJob(userId, jobId);
  if (job.contentItemId) {
    try { updateContentStatus(userId, job.contentItemId, "used"); } catch { /* live post stays live */ }
  }
  if (job.mediaId) {
    try { deletePublishMedia(job.mediaId); } catch { /* keep media */ }
  }
  return getPublishJob(userId, jobId);
}

/** Cancel via CAS; false when the job already moved (publishing/live). */
export function cancelPublishJob(userId: number, jobId: number): boolean {
  const moved = transitionPublishJob(
    userId,
    jobId,
    ["pending_approval", "approved", "failed", "uncertain"],
    { status: "cancelled", error: "" },
  );
  if (moved) {
    const job = getPublishJob(userId, jobId);
    if (job?.mediaId) {
      try { deletePublishMedia(job.mediaId); } catch { /* keep media */ }
    }
  }
  return moved;
}

export async function runPublishJob(
  userId: number,
  job: PublishJob,
  fetchFn: typeof fetch = fetch,
  pollDelayMs = 3000,
): Promise<void> {
  // Final gate before any provider call, whatever path approved the job
  // (approve_all, email confirm, auto-approve, queued during trial).
  if (!publishAllowedForChannel(userId, job.channel)) {
    transitionPublishJob(userId, job.id, ["approved"], {
      status: "approved",
      error: "plan_paused: direct publishing needs an active paid plan for this channel. Upgrade to resume — this post is kept, not deleted.",
    });
    return;
  }
  const leaseToken = randomUUID();
  const claimed = claimPublishJob(
    job.id,
    leaseToken,
    leaseExpiry(),
    new Date().toISOString(),
    MAX_PUBLISH_ATTEMPTS,
  );
  if (!claimed) return; // already claimed / not due / attempts exhausted
  const attempts = claimed.attempts;
  let phase: PublishPhase = claimed.publishPhase;
  let creationId = claimed.providerCreationId;
  try {
    const secret = getConnectedAccountSecret(userId, claimed.accountId);
    if (!secret || secret.account.status !== "connected") {
      throw new PublishError(
        "auth_expired",
        "The connection is no longer available. Please reconnect.",
        "token",
      );
    }
    const token = decryptToken(secret.tokenEncrypted);
    const profile = getProfile(userId);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
    const mediaUrl = claimed.mediaId && baseUrl
      ? signMediaUrl(claimed.mediaId, baseUrl)
      : claimed.mediaUrl || undefined;
    const result = await publishToProvider(
      {
        channel: claimed.channel,
        externalId: secret.account.externalId,
        token,
        body: claimed.body,
        mediaUrl,
        linkUrl: profile.bookingLink || undefined,
        resumeCreationId: creationId || undefined,
        resumePhase: phase || undefined,
        onPhase: (nextPhase, nextCreationId) => {
          phase = nextPhase;
          if (nextCreationId) creationId = nextCreationId;
          // Persist BEFORE the provider call this phase describes. If
          // the lease was lost, abort instead of posting unfenced.
          const ok = updatePublishJobWithLease(claimed.id, leaseToken, {
            publishPhase: nextPhase,
            providerCreationId: creationId,
            leaseExpiresAt: leaseExpiry(),
          });
          if (!ok) {
            throw new PublishError(
              "lease_lost",
              "Another runner took over this post.",
              "container",
            );
          }
        },
        onHeartbeat: () => {
          heartbeatPublishJob(claimed.id, leaseToken, leaseExpiry());
        },
        pollDelayMs,
      },
      fetchFn,
    );
    if (!result.externalPostId) {
      throw new PublishError(
        "provider_error",
        "Provider accepted the request without a post id; outcome uncertain.",
        "publish",
      );
    }
    const committed = updatePublishJobWithLease(claimed.id, leaseToken, {
      status: "published",
      externalPostId: result.externalPostId,
      error: "",
      publishedAt: new Date().toISOString(),
      publishPhase: "done",
      leaseToken: "",
      leaseExpiresAt: "",
    });
    if (!committed) return; // fenced out; reclaim path owns the outcome
    // Side effects after the publish commit are best-effort: their failure
    // must never flip a live post back into a retry (duplicate risk).
    try {
      if (claimed.contentItemId) updateContentStatus(userId, claimed.contentItemId, "used");
    } catch { /* live post stays live */ }
    try { if (claimed.mediaId) deletePublishMedia(claimed.mediaId); } catch { /* keep media */ }
    const owner = (() => { try { return getUserById(userId); } catch { return null; } })();
    if (owner?.email) {
      const base = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
      await sendEmail({
        to: owner.email,
        subject: "Polisha AI: bài của bạn đã đăng / Your post is live",
        text: `Bài đã đăng trên ${claimed.channel}.\n\n${claimed.body}\n\n${base}/app/settings`,
      }).catch(() => false);
    }
  } catch (err) {
    const error =
      err instanceof PublishError
        ? err
        : new PublishError(
            phase === "publish_requested" ? "network" : "provider_error",
            "Publishing failed. Please try again.",
            phase === "publish_requested" ? "publish" : "container",
          );
    if (error.code === "lease_lost") return; // another runner owns it now
    const clearLease = { leaseToken: "", leaseExpiresAt: "" };
    if (error.outcome === "uncertain") {
      updatePublishJobWithLease(claimed.id, leaseToken, {
        status: "uncertain",
        error:
          "The provider may have posted this, but the response was lost. Check the channel before retrying to avoid a duplicate.",
        publishPhase: phase || "publish_requested",
        providerCreationId: creationId,
        ...clearLease,
      });
    } else if (error.outcome === "retryable" && attempts < MAX_PUBLISH_ATTEMPTS) {
      updatePublishJobWithLease(claimed.id, leaseToken, {
        status: "approved",
        error: error.message,
        scheduledAt: new Date(
          Date.now() + retryDelayMs(attempts - 1),
        ).toISOString(),
        // Keep container_created so the retry resumes the same IG
        // container; a rate-limited publish_requested also resumes via
        // reconcile (429 = explicit rejection, but reconcile is safe).
        publishPhase: phase,
        providerCreationId: creationId,
        ...clearLease,
      });
    } else {
      updatePublishJobWithLease(claimed.id, leaseToken, {
        status: "failed",
        error: error.message,
        // Dead container: clear it so an owner retry starts fresh.
        ...(error.code === "container_error"
          ? { providerCreationId: "", publishPhase: "" }
          : { publishPhase: phase, providerCreationId: creationId }),
        ...clearLease,
      });
    }
  }
}

export interface PublishRunSummary {
  due: number;
  reclaimed: number;
  mediaCleaned: number;
  weeklyGenerated: number;
  weeklyQueued: number;
  weeklyIgSkipped: number;
}

/** Email owners a one-tap confirmation before scheduled posts. No reply = no post. */
export async function sendDueConfirmations(onlyUserId?: number): Promise<number> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  if (!baseUrl) return 0;
  const now = new Date();
  const horizon = new Date(now.getTime() + 72 * 60 * 60_000);
  let sent = 0;
  for (const job of listJobsNeedingConfirm(now.toISOString(), horizon.toISOString())) {
    try {
      if (onlyUserId && job.userId !== onlyUserId) continue;
      const rule = getAutomationRule(job.userId);
      const dueInMs = new Date(job.scheduledAt).getTime() - now.getTime();
      if (dueInMs > rule.confirmLeadHours * 60 * 60_000) continue;
      const owner = getUserById(job.userId);
      if (!owner?.email) continue;
      const whenText = new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "full", timeStyle: "short",
        timeZone: rule.timeZone || undefined,
      }).format(new Date(job.scheduledAt));
      const ttlMs = Math.max(60 * 60_000, dueInMs + 24 * 60 * 60_000);
      const ok = await sendEmail({
        to: owner.email,
        subject: "Polisha AI: xác nhận đăng bài? / Approve this post?",
        text: [
          `Bài sắp đăng trên ${job.channel} lúc ${whenText}${rule.timeZone ? ` (${rule.timeZone})` : ""}:`,
          "",
          job.body,
          "",
          `Duyệt đăng: ${signConfirmLink(job.id, "approve", baseUrl, ttlMs)}`,
          `Huỷ: ${signConfirmLink(job.id, "cancel", baseUrl, ttlMs)}`,
          `Sửa: ${baseUrl}/app/settings`,
          "",
          "Không phản hồi thì bài sẽ KHÔNG được đăng.",
        ].join("\n"),
      }).catch(() => false);
      // CAS mark: only the runner that wins the mark counts the send.
      if (ok && markConfirmSent(job.id)) sent += 1;
    } catch {
      // One owner's failure never blocks the rest of the batch.
    }
  }
  return sent;
}

const lastOpportunisticRun = new Map<number, number>();

/**
 * Opportunistic per-owner run for page renders: throttled to once a
 * minute per owner and meant to be called via after()/fire-and-forget
 * so a slow publish run never blocks the page that triggered it.
 */
export async function processDuePublishJobsThrottled(userId: number): Promise<void> {
  const now = Date.now();
  if (now - (lastOpportunisticRun.get(userId) ?? 0) < 60_000) return;
  lastOpportunisticRun.set(userId, now);
  await processDuePublishJobs(userId).catch(() => undefined);
}

export async function processDuePublishJobs(onlyUserId?: number): Promise<PublishRunSummary> {
  // System-wide cron path also sweeps past-due grace: downgrade paid
  // plans whose card failed >7 days ago even without a new webhook.
  if (!onlyUserId) {
    try { sweepPastDueGrace(); } catch { /* billing sweep never blocks publishing */ }
  }
  // 1) Auto-generate a new week for owners who enabled automation and
  //    consented (pending_approval by default; see autoWeekly.ts).
  // 2) Email confirmations for pending posts, 3) publish approved due jobs.
  // Opportunistic runs from a signed-in page only touch that owner;
  // the cron route (no onlyUserId) is the only system-wide runner.
  const weekly = onlyUserId
    ? await generateWeeklyForUser(onlyUserId, new Date())
        .then((r) => ({
          checked: 1,
          generated: r.status === "queued" ? 1 : 0,
          queued: r.queued,
          igSkipped: r.igSkipped,
          quotaReached: r.status === "quota_reached" ? 1 : 0,
          noChannel: r.status === "no_channel" ? 1 : 0,
        }))
        .catch(() => ({
          checked: 0, generated: 0, queued: 0, igSkipped: 0, quotaReached: 0, noChannel: 0,
        }))
    : await processAutoWeekly().catch(() => ({
        checked: 0, generated: 0, queued: 0, igSkipped: 0, quotaReached: 0, noChannel: 0,
      }));
  await sendDueConfirmations(onlyUserId).catch(() => 0);
  const reclaimed = reclaimStuckPublishJobs(new Date().toISOString());
  const mediaCleaned = cleanupExpiredPublishMedia(new Date().toISOString());
  const due = listDuePublishJobs(new Date().toISOString())
    .filter((job) => !onlyUserId || job.userId === onlyUserId);
  for (const job of due) {
    // Batch isolation: one job throwing never starves the rest.
    try {
      await runPublishJob(job.userId, job);
    } catch {
      // runPublishJob records its own outcome; keep the batch moving.
    }
  }
  return {
    due: due.length,
    reclaimed,
    mediaCleaned,
    weeklyGenerated: weekly.generated,
    weeklyQueued: weekly.queued,
    weeklyIgSkipped: weekly.igSkipped,
  };
}
