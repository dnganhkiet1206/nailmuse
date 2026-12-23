import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  cancelChannelSelection,
  confirmChannelSelection,
  listGrantAccounts,
  recordConsentEvent,
} from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

/**
 * Post-OAuth channel selection. Discovered channels stay
 * pending_selection (cannot publish) until the owner explicitly picks
 * them here; unchosen/cancelled/expired pending channels are deleted.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) return NextResponse.json({ error: "demo" }, { status: 403 });
  const limited = checkRateLimit(`channel-selection:${user.id}`, 30, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const grantId = typeof body.grantId === "string" ? body.grantId.slice(0, 80) : "";
  if (!grantId) return NextResponse.json({ error: "invalid_grant" }, { status: 400 });
  const grantAccounts = listGrantAccounts(user.id, grantId);
  if (!grantAccounts.length) {
    return NextResponse.json({ error: "grant_not_found" }, { status: 404 });
  }
  if (body.action === "cancel") {
    const removed = cancelChannelSelection(user.id, grantId);
    if (removed > 0) recordConsentEvent({
      userId: user.id,
      domain: "owner_connect",
      action: "declined",
      subject: grantAccounts[0].provider,
      source: "channel_selection",
      detail: `removed:${removed}`,
    });
    return NextResponse.json({ ok: true, connectedIds: [], removed });
  }
  const rawIds = Array.isArray(body.accountIds) ? body.accountIds : null;
  if (
    !rawIds ||
    rawIds.length > 50 ||
    !rawIds.every((v) => Number.isInteger(v) && (v as number) > 0)
  ) {
    return NextResponse.json({ error: "invalid_accounts" }, { status: 400 });
  }
  const connectedIds = confirmChannelSelection(
    user.id,
    grantId,
    [...new Set(rawIds as number[])],
  );
  for (const account of grantAccounts) {
    if (connectedIds.includes(account.id)) {
      recordConsentEvent({
        userId: user.id,
        domain: "owner_connect",
        action: "selected",
        channel: account.channel,
        subject: account.provider,
        source: "channel_selection",
      });
    }
  }
  return NextResponse.json({ ok: true, connectedIds });
}
