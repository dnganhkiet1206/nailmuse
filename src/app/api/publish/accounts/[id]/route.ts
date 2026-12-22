import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteConnectedAccount, deletePublishMedia, getConnectedAccountSecret, listPublishJobs } from "@/lib/db";
import { decryptToken, revokeProviderToken } from "@/lib/publishing";

type Params = { params: Promise<{ id: string }> };

/** One-tap disconnect: revoke at the provider (best effort), then delete. */
export async function DELETE(_req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const secret = getConnectedAccountSecret(user.id, id);
  if (!secret) return NextResponse.json({ error: "not_found" }, { status: 404 });
  try {
    await revokeProviderToken(secret.account.provider, decryptToken(secret.tokenEncrypted));
  } catch {
    // Token may be undecryptable after key rotation; local delete proceeds.
  }
  for (const job of listPublishJobs(user.id, 200)) {
    if (job.accountId === id && job.mediaId) deletePublishMedia(job.mediaId);
  }
  deleteConnectedAccount(user.id, id);
  return NextResponse.json({ ok: true });
}
