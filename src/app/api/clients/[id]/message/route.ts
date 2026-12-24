import { NextResponse } from "next/server";
import { generateRebookMessage } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { claimDurableRate, getClient, getProfile } from "@/lib/db";
import { trialEmailHash } from "@/lib/trial";
import { acquireGenerationLock, checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { aiRequiresVerification } from "@/lib/verification";
import { canMessageClient } from "@/lib/consent";
import { readJsonObject } from "@/lib/http";

// Rebook reminders do not consume a monthly generation — bringing a
// client back should never feel metered — but AI calls still get a
// per-salon daily ceiling and the one-in-flight lock, so one account
// cannot exhaust the shared provider budget for every paying salon.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`rebook:${user.id}`, 30, 60 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  // Durable per canonical inbox: alias accounts share one rebook-AI
  // allowance and a restart never resets it.
  const dailyLimit = user.plan === "free" || user.isGuest ? 10 : 50;
  if (!claimDurableRate(`rebook-day:${trialEmailHash(user.email)}`, dailyLimit, 24 * 60 * 60 * 1000)) {
    return rateLimitResponse(3600);
  }

  const { id } = await params;
  const clientId = Number(id);
  const client =
    Number.isInteger(clientId) && clientId > 0 ? getClient(user.id, clientId) : null;
  if (!client) {
    return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
  }
  const body = await readJsonObject(req).catch(() => null);
  const requested = body?.channel === "email" || body?.channel === "sms"
    ? body.channel
    : null;
  const smsReady = canMessageClient(client.consentSms) && Boolean(client.phone);
  const emailReady = canMessageClient(client.consentEmail) && Boolean(client.email);
  const channel = requested ?? (smsReady ? "sms" : emailReady ? "email" : null);
  if (!channel || (channel === "sms" ? !smsReady : !emailReady)) {
    return NextResponse.json(
      {
        error: "consent_required",
        message: "This client has not confirmed marketing consent for that channel, or the contact detail is missing.",
      },
      { status: 403 },
    );
  }
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(client.lastVisit)) / 86400000),
  );
  const releaseLock = acquireGenerationLock(user.id);
  if (!releaseLock) {
    return NextResponse.json(
      { error: "generation_in_progress", message: "A message is already being written. Wait for it to finish." },
      { status: 409 },
    );
  }
  try {
    const result = await generateRebookMessage(
      getProfile(user.id),
      { name: client.name, service: client.service, weeks: Math.max(1, Math.round(days / 7)) },
      { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified), aiFree: user.plan === "free", channel },
    );
    return NextResponse.json(result);
  } finally {
    releaseLock();
  }
}
