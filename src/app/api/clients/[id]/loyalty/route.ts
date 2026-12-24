import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { plausibleLocalToday, todayIso } from "@/lib/dates";
import {
  awardLoyaltyPoints,
  mintLoyaltyCardToken,
  redeemLoyaltyPoints,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

/**
 * Owner-only loyalty actions (one tap in Rebook): earn, redeem, or mint
 * a fresh card link. Clients can never award themselves points — this
 * route requires the salon owner's session, and the DB layer scopes
 * every action to that owner's clients (cross-user = 404).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`loyalty-action:${user.id}`, 180, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const { id } = await params;
  const clientId = Number(id);
  if (!Number.isInteger(clientId) || clientId <= 0) {
    return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
  }
  const body = await readJsonObject(req, 4096);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const action = getStr(body, "action", 20);
  const eventKey = getStr(body, "eventKey", 80);
  const localDate = plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? todayIso();

  if (action === "card-link") {
    // Rotating kills the old link; the raw token is shown once, here.
    const token = mintLoyaltyCardToken(user.id, clientId);
    if (!token) {
      return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, cardPath: `/card/${token}` });
  }

  if (action === "earn") {
    if (!eventKey) {
      return NextResponse.json(
        { error: "event_key_required", message: "Missing idempotency key." },
        { status: 400 },
      );
    }
    const localHourRaw = Number(body.localHour);
    const localHour = Number.isInteger(localHourRaw) && localHourRaw >= 0 && localHourRaw <= 23
      ? localHourRaw
      : new Date().getHours();
    const result = awardLoyaltyPoints(user.id, clientId, { eventKey, localDate, localHour });
    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
          message: result.error === "loyalty_disabled"
            ? "Turn on loyalty points first."
            : "Client not found.",
        },
        { status: result.error === "not_found" ? 404 : 409 },
      );
    }
    return NextResponse.json(result);
  }

  if (action === "redeem") {
    if (!eventKey) {
      return NextResponse.json(
        { error: "event_key_required", message: "Missing idempotency key." },
        { status: 400 },
      );
    }
    const result = redeemLoyaltyPoints(user.id, clientId, { eventKey, localDate });
    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
          message: result.error === "insufficient_points"
            ? "Not enough points for the reward yet."
            : "Client not found.",
          balance: result.balance,
          settings: result.settings,
        },
        { status: result.error === "not_found" ? 404 : 409 },
      );
    }
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "invalid_action", message: "Unknown action." }, { status: 400 });
}
