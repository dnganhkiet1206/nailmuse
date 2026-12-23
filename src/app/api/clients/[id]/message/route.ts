import { NextResponse } from "next/server";
import { generateRebookMessage } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import { getClient, getProfile } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { aiRequiresVerification } from "@/lib/verification";
import { canMessageClient } from "@/lib/consent";
import { readJsonObject } from "@/lib/http";

// Rebook reminders are short retention messages: rate-limited and capped by
// the global AI budget, but they do not consume a monthly generation —
// bringing a client back should never feel metered.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`rebook:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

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
  const result = await generateRebookMessage(
    getProfile(user.id),
    { name: client.name, service: client.service, weeks: Math.max(1, Math.round(days / 7)) },
    { allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified), channel },
  );
  return NextResponse.json(result);
}
