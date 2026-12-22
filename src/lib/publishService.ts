import {
  claimPublishJob,
  cleanupExpiredPublishMedia,
  deletePublishMedia,
  getConnectedAccountSecret,
  getProfile,
  getPublishJob,
  getAutomationRule,
  getUserById,
  listDuePublishJobs,
  listJobsNeedingConfirm,
  markConfirmSent,
  reclaimStuckPublishJobs,
  recordFunnelEvent,
  updatePublishJob,
} from "./db";
import { generateWeeklyForUser, processAutoWeekly } from "./autoWeekly";
import { sendEmail } from "./email";
import {
  decryptToken,
  signConfirmLink,
  isDue,
  isRetryableKind,
  isUncertainKind,
  MAX_PUBLISH_ATTEMPTS,
  PublishError,
  publishToProvider,
  retryDelayMs,
  signMediaUrl,
  type PublishJob,
} from "./publishing";

/**
 * Approval gate + runner. A job is created as pending_approval; only the
 * owner's explicit approve action moves it to approved, and only approved
 * due jobs are ever sent to a provider. Nothing auto-posts.
 * Transient failures retry with backoff (attempts capped); auth/config
 * failures fail visibly so the owner can reconnect.
 */

export async function approvePublishJob(
  userId: number,
  jobId: number,
): Promise<PublishJob | null> {
  const job = getPublishJob(userId, jobId);
  if (!job) return null;
  if (job.status !== "pending_approval" && job.status !== "failed" && job.status !== "uncertain") return job;
  updatePublishJob(jobId, { status: "approved", error: "", attempts: 0 });
  recordFunnelEvent(userId, "publish_approved");
  const approved = getPublishJob(userId, jobId) as PublishJob;
  if (isDue(approved)) {
    await runPublishJob(userId, approved);
    return getPublishJob(userId, jobId);
  }
  return approved;
}

export async function runPublishJob(userId: number, job: PublishJob): Promise<void> {
  if (!claimPublishJob(job.id)) return; // atomic: already claimed / not approved
  try {
    const secret = getConnectedAccountSecret(userId, job.accountId);
    if (!secret || secret.account.status !== "connected") {
      throw new PublishError("auth_expired", "The connection is no longer available. Please reconnect.");
    }
    const token = decryptToken(secret.tokenEncrypted);
    const profile = getProfile(userId);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
    const mediaUrl = job.mediaId && baseUrl
      ? signMediaUrl(job.mediaId, baseUrl)
      : job.mediaUrl || undefined;
    const result = await publishToProvider({
      channel: job.channel,
      externalId: secret.account.externalId,
      token,
      body: job.body,
      mediaUrl,
      linkUrl: profile.bookingLink || undefined,
    });
    if (!result.externalPostId) {
      throw new PublishError("provider_error", "Provider accepted the request without a post id; outcome uncertain.");
    }
    updatePublishJob(job.id, {
      status: "published",
      externalPostId: result.externalPostId,
      error: "",
      publishedAt: new Date().toISOString(),
    });
    // Side effects after the publish commit are best-effort: their failure
    // must never flip a live post back into a retry (duplicate risk).
    try { if (job.mediaId) deletePublishMedia(job.mediaId); } catch { /* keep media */ }
    const owner = (() => { try { return getUserById(userId); } catch { return null; } })();
    if (owner?.email) {
      const base = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
      await sendEmail({
        to: owner.email,
        subject: "Polisha AI: bài của bạn đã đăng / Your post is live",
        text: `Bài đã đăng trên ${job.channel}.\n\n${job.body}\n\n${base}/app/settings`,
      }).catch(() => false);
    }
  } catch (err) {
    const kind = err instanceof PublishError ? err.code : "network";
    const attempts = (job.attempts ?? 0) + 1;
    const message = err instanceof PublishError ? err.message : "Publishing failed. Please try again.";
    if (isUncertainKind(kind)) {
      updatePublishJob(job.id, {
        status: "uncertain",
        attempts,
        error: "The provider may have posted this, but the response was lost. Check the channel before retrying to avoid a duplicate.",
      });
    } else if (isRetryableKind(kind) && attempts < MAX_PUBLISH_ATTEMPTS) {
      updatePublishJob(job.id, {
        status: "approved",
        attempts,
        error: message,
        scheduledAt: new Date(Date.now() + retryDelayMs(attempts - 1)).toISOString(),
      });
    } else {
      updatePublishJob(job.id, { status: "failed", attempts, error: message });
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

/** Cron entry: reclaim stuck jobs, clean expired media, run due jobs. */
/** Email owners a one-tap confirmation before scheduled posts. No reply = no post. */
export async function sendDueConfirmations(onlyUserId?: number): Promise<number> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  if (!baseUrl) return 0;
  const now = new Date();
  const horizon = new Date(now.getTime() + 72 * 60 * 60_000);
  let sent = 0;
  for (const job of listJobsNeedingConfirm(now.toISOString(), horizon.toISOString())) {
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
    if (ok) { markConfirmSent(job.id); sent += 1; }
  }
  return sent;
}

export async function processDuePublishJobs(onlyUserId?: number): Promise<PublishRunSummary> {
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
  const reclaimed = reclaimStuckPublishJobs(new Date(Date.now() - 15 * 60_000).toISOString());
  const mediaCleaned = cleanupExpiredPublishMedia(new Date().toISOString());
  const due = listDuePublishJobs(new Date().toISOString())
    .filter((job) => !onlyUserId || job.userId === onlyUserId);
  for (const job of due) {
    await runPublishJob(job.userId, job);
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
