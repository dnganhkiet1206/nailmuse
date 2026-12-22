import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBillingInfo, hasUsedTrial, setStripeCustomer } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";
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
  let customerId = billing?.stripeCustomerId || "";
  if (!customerId) {
    const created = await createStripeCustomer(user.email, user.id);
    if (!created) {
      return NextResponse.json(
        { error: "billing_error", message: "Could not start checkout. Try again." },
        { status: 502 },
      );
    }
    customerId = created;
    setStripeCustomer(user.id, customerId);
  }

  // The 14-day trial is once per account and once per email identity:
  // after cancelling, subscribing again bills immediately.
  const trialPeriodDays = hasUsedTrial(user.id, user.email) ? 0 : trialDays();
  const url = await createCheckoutSession({
    customerId,
    priceId,
    userId: user.id,
    plan,
    successUrl: `${siteUrl()}/app/settings?billing=success`,
    cancelUrl: `${siteUrl()}/app/settings?billing=cancelled`,
    trialPeriodDays,
  });
  if (!url) {
    return NextResponse.json(
      { error: "billing_error", message: "Could not start checkout. Try again." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, url, trialDays: trialPeriodDays });
}
