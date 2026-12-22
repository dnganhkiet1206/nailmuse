import {
  claimPublishJob,
  cleanupExpiredPublishMedia,
  deletePublishMedia,
  getConnectedAccountSecret,
  getProfile,
  getPublishJob,
  listDuePublishJobs,
  reclaimStuckPublishJobs,
  updatePublishJob,
} from "./db";
import {
  decryptToken,
  isDue,
  isRetryableKind,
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
  if (job.status !== "pending_approval" && job.status !== "failed") return job;
  updatePublishJob(jobId, { status: "approved", error: "", attempts: 0 });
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
    updatePublishJob(job.id, {
      status: "published",
      externalPostId: result.externalPostId,
      error: "",
      publishedAt: new Date().toISOString(),
    });
    if (job.mediaId) deletePublishMedia(job.mediaId);
  } catch (err) {
    const kind = err instanceof PublishError ? err.code : "network";
    const attempts = (job.attempts ?? 0) + 1;
    const message = err instanceof PublishError ? err.message : "Publishing failed. Please try again.";
    if (isRetryableKind(kind) && attempts < MAX_PUBLISH_ATTEMPTS) {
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

export interface PublishRunSummary { due: number; reclaimed: number; mediaCleaned: number }

/** Cron entry: reclaim stuck jobs, clean expired media, run due jobs. */
export async function processDuePublishJobs(): Promise<PublishRunSummary> {
  const reclaimed = reclaimStuckPublishJobs(new Date(Date.now() - 15 * 60_000).toISOString());
  const mediaCleaned = cleanupExpiredPublishMedia(new Date().toISOString());
  const due = listDuePublishJobs(new Date().toISOString());
  for (const job of due) {
    await runPublishJob(job.userId, job);
  }
  return { due: due.length, reclaimed, mediaCleaned };
}
