import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  cancelPublishJobsForAccounts,
  deleteConnectedAccount,
  deletePublishMedia,
  getConnectedAccountSecret,
  hasPublishingJobForAccounts,
  listAccountIdsSharingToken,
  listGrantAccounts,
  listPublishJobs,
  pruneAutomationAccountIds,
  recordConsentEvent,
} from "@/lib/db";
import { decryptToken, revokeProviderToken } from "@/lib/publishing";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

type Params = { params: Promise<{ id: string }> };

/**
 * Disconnect one channel (default) or the whole OAuth grant
 * (?scope=grant). The provider token is revoked ONLY when the last
 * channel using it goes away — disconnecting a Page must not kill a
 * still-connected Instagram sharing the same grant token, and vice
 * versa. Refused (409) while a post is mid-publish on any affected
 * channel, so a live runner never loses its account under it.
 */
export async function DELETE(req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limited = checkRateLimit(`disconnect:${user.id}`, 30, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const secret = getConnectedAccountSecret(user.id, id);
  if (!secret) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const scope = new URL(req.url).searchParams.get("scope");
  const grantAccounts = secret.account.grantId
    ? listGrantAccounts(user.id, secret.account.grantId)
    : [];
  const targetIds =
    scope === "grant" && grantAccounts.length
      ? grantAccounts.map((a) => a.id)
      : [id];
  if (hasPublishingJobForAccounts(user.id, targetIds)) {
    return NextResponse.json(
      {
        error: "publishing_in_progress",
        message:
          "A post is publishing on this channel right now. Wait for it to finish, then disconnect.",
      },
      { status: 409 },
    );
  }
  // Token siblings (same fingerprint): revoke only if every channel
  // using this token is being removed in this request.
  const tokenSiblings = listAccountIdsSharingToken(user.id, id);
  const lastTokenUse = tokenSiblings.every((sibling) =>
    targetIds.includes(sibling),
  );
  let revoked = false;
  if (lastTokenUse) {
    try {
      revoked = await revokeProviderToken(
        secret.account.provider,
        decryptToken(secret.tokenEncrypted),
      );
    } catch {
      revoked = false; // undecryptable after key rotation; local delete proceeds
    }
  }
  // Revoke awaited: a runner may have claimed a job meanwhile. Recheck
  // synchronously before any delete; the deletes below do not await, so
  // no new claim can interleave in this process.
  if (hasPublishingJobForAccounts(user.id, targetIds)) {
    return NextResponse.json(
      { error: "publishing_in_progress", message: "A post started publishing while disconnecting. Wait for it to finish, then disconnect." },
      { status: 409 },
    );
  }
  cancelPublishJobsForAccounts(user.id, targetIds);
  for (const job of listPublishJobs(user.id, 500)) {
    if (targetIds.includes(job.accountId) && job.mediaId) {
      deletePublishMedia(job.mediaId);
    }
  }
  for (const targetId of targetIds) deleteConnectedAccount(user.id, targetId);
  pruneAutomationAccountIds(user.id, targetIds);
  recordConsentEvent({
    userId: user.id,
    domain: "owner_connect",
    action: "revoked",
    channel: secret.account.channel,
    subject: secret.account.provider,
    source: scope === "grant" ? "disconnect_grant" : "disconnect_channel",
    detail: `channels:${targetIds.length} provider_revoked:${revoked}`,
  });
  return NextResponse.json({
    ok: true,
    removedIds: targetIds,
    providerRevoked: revoked,
    // Honest signal: local disconnect done, provider-side revoke not
    // confirmed — owner can also remove access in Facebook/Google.
    revokeUnconfirmed: lastTokenUse && !revoked,
  });
}
