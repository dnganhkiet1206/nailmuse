import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { randomUUID } from "node:crypto";
import {
  attachCheckoutSession,
  claimCheckoutReservation,
  getBillingInfo,
  hasUsedTrial,
  releaseCheckoutReservation,
  setStripeCustomer,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";
import { aiRequiresVerification } from "@/lib/verification";
import {
  createCheckoutSession,
  createStripeCustomer,
  isBillingConfigured,
  priceIdForPlan,
  trialDays,
} from "@/lib/stripe";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in first." },
      { status: 401 },
    );
  }
  if (user.isGuest) {
    return NextResponse.json(
      {
        error: "demo_account",
        message: "Create a free account before choosing a paid plan.",
      },
      { status: 403 },
    );
  }
  const limited = checkRateLimit(`billing:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  if (!isBillingConfigured()) {
    return NextResponse.json(
      {
        error: "billing_not_configured",
        message: "Billing is not connected yet, so no card will be charged.",
      },
      { status: 503 },
    );
  }

  const body = await readJsonObject(req);
  const plan = body ? getStr(body, "plan", 20) : "";
  const interval = body && getStr(body, "interval", 10) === "year" ? "year" : "month";
  const priceId = priceIdForPlan(plan, interval);
  if (!priceId) {
    return NextResponse.json(
      { error: "invalid_plan", message: "Choose the Starter or Pro plan." },
      { status: 400 },
    );
  }
  if (user.plan === plan) {
    return NextResponse.json(
      { error: "already_on_plan", message: "You are already on this plan." },
      { status: 409 },
    );
  }

  const billing = getBillingInfo(user.id);
  if (billing?.stripeSubscriptionId) {
    // Already subscribed: plan changes go through the Billing Portal so
    // Stripe prorates the existing subscription instead of creating a
    // second one and charging twice.
    return NextResponse.json(
      {
        error: "already_subscribed",
        message:
          "You already have an active subscription. Use Manage billing to change plans — Stripe will prorate the difference.",
      },
      { status: 409 },
    );
  }
  // Claim the single active checkout slot BEFORE calling Stripe, so two
  // concurrent checkouts (double-tap, two tabs) cannot mint two sessions
  // / two subscriptions. The reservation id is the Stripe idempotency
  // key; an uncertain outcome keeps the slot until the session expires.
  // A free trial requires a verified inbox (when email is configured);
  // unverified accounts may still pay, they just do not get free days
  // to farm with throwaway addresses.
  const trialPeriodDays =
    hasUsedTrial(user.id, user.email) || aiRequiresVerification(user.emailVerified)
      ? 0
      : trialDays();
  const expiresAtSec = Math.floor(Date.now() / 1000) + 31 * 60;
  const { reservation, conflict } = claimCheckoutReservation({
    id: randomUUID(),
    userId: user.id,
    plan,
    priceId,
    trialDays: trialPeriodDays,
    expiresAt: new Date(expiresAtSec * 1000).toISOString(),
  });
  if (conflict) {
    return NextResponse.json(
      {
        error: "checkout_in_progress",
        message:
          "A checkout is already open for this account. Finish it or wait a few minutes and try again.",
      },
      { status: 409 },
    );
  }

  let customerId = billing?.stripeCustomerId || "";
  if (!customerId) {
    const created = await createStripeCustomer(user.email, user.id, reservation.id);
    if (!created.customerId) {
      if (created.outcome === "rejected") releaseCheckoutReservation(reservation.id);
      return NextResponse.json(
        { error: "billing_error", message: "Could not start checkout. Try again." },
        { status: 502 },
      );
    }
    customerId = created.customerId;
    // CAS: if a concurrent flow already stored a customer, keep that one
    // as canonical (this reservation still references its own below).
    if (!setStripeCustomer(user.id, customerId)) {
      customerId = getBillingInfo(user.id)?.stripeCustomerId || customerId;
    }
  }

  const session = await createCheckoutSession({
    customerId,
    priceId,
    userId: user.id,
    plan,
    successUrl: `${siteUrl()}/app/settings?billing=success`,
    cancelUrl: `${siteUrl()}/app/settings?billing=cancelled`,
    trialPeriodDays,
    reservationId: reservation.id,
    expiresAt: expiresAtSec,
  });
  if (!session.url || !session.sessionId) {
    // Definitive rejection frees the slot; uncertain keeps it (the
    // session may exist and be payable) until expiry/webhook.
    if (session.outcome === "rejected") releaseCheckoutReservation(reservation.id);
    return NextResponse.json(
      { error: "billing_error", message: "Could not start checkout. Try again." },
      { status: 502 },
    );
  }
  attachCheckoutSession(
    reservation.id,
    customerId,
    session.sessionId,
    new Date(session.expiresAt * 1000).toISOString(),
  );
  return NextResponse.json({ ok: true, url: session.url, trialDays: trialPeriodDays });
}
