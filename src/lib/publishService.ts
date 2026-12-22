import {
  claimPublishJob,
  getConnectedAccountSecret,
  getProfile,
  getPublishJob,
  listDuePublishJobs,
  updatePublishJob,
} from "./db";
import {
  decryptToken,
  isDue,
  PublishError,
  publishToProvider,
  type PublishJob,
} from "./publishing";

/**
 * Approval gate + runner. A job is created as pending_approval; only the
 * owner's explicit approve action moves it to approved, and only approved
 * due jobs are ever sent to a provider. Nothing auto-posts.
 */

export async function approvePublishJob(
  userId: number,
  jobId: number,
): Promise<PublishJob | null> {
  const job = getPublishJob(userId, jobId);
  if (!job) return null;
  if (job.status !== "pending_approval" && job.status !== "failed") return job;
  updatePublishJob(jobId, { status: "approved", error: "" });
  const approved = getPublishJob(userId, jobId) as PublishJob;
  if (isDue(approved)) {
    await runPublishJob(userId, approved);
    return getPublishJob(userId, jobId);
  }
  return approved;
}

export async function runPublishJob(userId: number, job: PublishJob): Promise<void> {
  if (!claimPublishJob(job.id)) return; // already claimed / not approved
  try {
    const secret = getConnectedAccountSecret(userId, job.accountId);
    if (!secret || secret.account.status !== "connected") {
      throw new PublishError("auth_expired", "The connection is no longer available. Please reconnect.");
    }
    const token = decryptToken(secret.tokenEncrypted);
    const profile = getProfile(userId);
    const result = await publishToProvider({
      channel: job.channel,
      externalId: secret.account.externalId,
      token,
      body: job.body,
      mediaUrl: job.mediaUrl || undefined,
      linkUrl: profile.bookingLink || undefined,
    });
    updatePublishJob(job.id, {
      status: "published",
      externalPostId: result.externalPostId,
      error: "",
      publishedAt: new Date().toISOString(),
    });
  } catch (err) {
    updatePublishJob(job.id, {
      status: "failed",
      error:
        err instanceof PublishError
          ? err.message
          : "Publishing failed. Please try again.",
    });
  }
}

/** Run every approved job whose scheduled time has arrived. */
export async function processDuePublishJobs(): Promise<number> {
  const due = listDuePublishJobs(new Date().toISOString());
  for (const job of due) {
    await runPublishJob(job.userId, job);
  }
  return due.length;
}
