import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Minimal Stripe integration over the HTTP API (no SDK dependency):
 * Checkout Sessions for upgrades, Billing Portal for self-serve changes,
 * and signed webhooks as the source of truth for plan changes.
 *
 * Configure STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_STARTER
 * and STRIPE_PRICE_PRO. Until then billing endpoints return 503 and the UI
 * says billing is not connected — nothing charges a card.
 */
export function isBillingConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_WEBHOOK_SECRET &&
      process.env.STRIPE_PRICE_STARTER &&
      process.env.STRIPE_PRICE_PRO,
  );
}

export function priceIdForPlan(
  plan: string,
  interval: string = "month",
): string | null {
  if (interval === "year") {
    if (plan === "starter") return process.env.STRIPE_PRICE_STARTER_YEAR || null;
    if (plan === "pro") return process.env.STRIPE_PRICE_PRO_YEAR || null;
    return null;
  }
  if (plan === "starter") return process.env.STRIPE_PRICE_STARTER || null;
  if (plan === "pro") return process.env.STRIPE_PRICE_PRO || null;
  return null;
}

export function planForPriceId(priceId: string): string | null {
  if (
    priceId &&
    (priceId === process.env.STRIPE_PRICE_STARTER ||
      priceId === process.env.STRIPE_PRICE_STARTER_YEAR)
  )
    return "starter";
  if (
    priceId &&
    (priceId === process.env.STRIPE_PRICE_PRO ||
      priceId === process.env.STRIPE_PRICE_PRO_YEAR)
  )
    return "pro";
  return null;
}

export type StripeOutcome = "ok" | "rejected" | "uncertain";

export interface StripeResult {
  outcome: StripeOutcome;
  data: Record<string, unknown> | null;
  status: number;
}

/**
 * POST to Stripe classifying the outcome: an HTTP error response is a
 * definitive rejection (safe to release a reservation / retry with a new
 * idempotency key); a network failure/timeout is uncertain — Stripe may
 * have created the object, so callers must keep their reservation and
 * retry with the SAME idempotency key.
 */
export async function stripePostResult(
  path: string,
  params: Record<string, string>,
  idempotencyKey?: string,
  fetchFn: typeof fetch = fetch,
): Promise<StripeResult> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return { outcome: "rejected", data: null, status: 0 };
  try {
    const res = await fetchFn(`https://api.stripe.com/v1${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": idempotencyKey || randomUUID(),
      },
      body: new URLSearchParams(params).toString(),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!res.ok) {
      console.error("[stripe] provider error", res.status, path);
      // 5xx from Stripe itself is not proof nothing was created.
      return {
        outcome: res.status >= 500 ? "uncertain" : "rejected",
        data: null,
        status: res.status,
      };
    }
    return { outcome: "ok", data, status: res.status };
  } catch (error) {
    console.error("[stripe] request failed:", error);
    return { outcome: "uncertain", data: null, status: 0 };
  }
}

async function stripePost(
  path: string,
  params: Record<string, string>,
  idempotencyKey?: string,
): Promise<Record<string, unknown> | null> {
  return (await stripePostResult(path, params, idempotencyKey)).data;
}

/**
 * Create the Stripe customer inside a checkout reservation. The
 * idempotency key is deterministic per reservation, so an uncertain
 * retry returns the same customer instead of minting a second one.
 */
export async function createStripeCustomer(
  email: string,
  userId: number,
  reservationId?: string,
  fetchFn: typeof fetch = fetch,
): Promise<{ customerId: string | null; outcome: StripeOutcome }> {
  const result = await stripePostResult(
    "/customers",
    { email, "metadata[user_id]": String(userId) },
    reservationId ? `customer-${reservationId}` : `customer-user-${userId}`,
    fetchFn,
  );
  return {
    customerId: typeof result.data?.id === "string" ? result.data.id : null,
    outcome: result.outcome,
  };
}

export function trialDays(): number {
  const raw = Number(process.env.STRIPE_TRIAL_DAYS ?? "14");
  return Number.isFinite(raw) ? Math.min(30, Math.max(0, Math.floor(raw))) : 14;
}

export interface CheckoutInput {
  customerId: string;
  priceId: string;
  userId: number;
  plan: string;
  successUrl: string;
  cancelUrl: string;
  /**
   * Free-trial length for THIS checkout, decided by the caller from trial
   * eligibility (once per account/email). 0 = bill immediately; the trial
   * is never attached implicitly here.
   */
  trialPeriodDays: number;
  /** Reservation that claimed the single active checkout slot. */
  reservationId: string;
  /** Unix seconds; Stripe expires the session (and our reservation). */
  expiresAt: number;
}

/** Pure param builder so tests can prove when the trial is attached. */
export function buildCheckoutParams(
  input: CheckoutInput,
): Record<string, string> {
  const trial = Math.max(0, Math.floor(input.trialPeriodDays) || 0);
  return {
    mode: "subscription",
    customer: input.customerId,
    "line_items[0][price]": input.priceId,
    "line_items[0][quantity]": "1",
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    client_reference_id: String(input.userId),
    expires_at: String(input.expiresAt),
    "metadata[user_id]": String(input.userId),
    "metadata[reservation_id]": input.reservationId,
    "metadata[plan]": input.plan,
    // The webhook stamps the trial as used from this metadata when the
    // checkout completes, before any cancellation can happen.
    "metadata[trial_days]": String(trial),
    "subscription_data[metadata][user_id]": String(input.userId),
    "subscription_data[metadata][plan]": input.plan,
    "subscription_data[metadata][trial_days]": String(trial),
    ...(trial > 0
      ? { "subscription_data[trial_period_days]": String(trial) }
      : {}),
    allow_promotion_codes: "true",
  };
}

export interface CheckoutSessionResult {
  outcome: StripeOutcome;
  sessionId: string;
  url: string;
  expiresAt: number;
}

export async function createCheckoutSession(
  input: CheckoutInput,
  fetchFn: typeof fetch = fetch,
): Promise<CheckoutSessionResult> {
  const result = await stripePostResult(
    "/checkout/sessions",
    buildCheckoutParams(input),
    // Idempotency key = reservation id: retries of an uncertain create
    // replay the same session; a different checkout gets a new slot.
    `checkout-${input.reservationId}`,
    fetchFn,
  );
  return {
    outcome: result.outcome,
    sessionId: typeof result.data?.id === "string" ? result.data.id : "",
    url: typeof result.data?.url === "string" ? result.data.url : "",
    expiresAt:
      typeof result.data?.expires_at === "number"
        ? result.data.expires_at
        : input.expiresAt,
  };
}

/** Expire an open Checkout Session (account deletion). */
export async function expireCheckoutSession(
  sessionId: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  if (!sessionId) return true;
  const result = await stripePostResult(
    `/checkout/sessions/${encodeURIComponent(sessionId)}/expire`,
    {},
    `expire-${sessionId}`,
    fetchFn,
  );
  // Already expired/completed sessions reject with 400: that still
  // means it can no longer be paid, which is what deletion needs.
  return result.outcome === "ok" || result.status === 400 || result.status === 404;
}

/** Best-effort: keep Stripe receipts going to the account's current email. */
export async function updateStripeCustomerEmail(
  customerId: string,
  email: string,
): Promise<boolean> {
  if (!customerId) return false;
  const data = await stripePost(`/customers/${encodeURIComponent(customerId)}`, {
    email,
  });
  return Boolean(data);
}

export async function createPortalSession(
  customerId: string,
  returnUrl: string,
): Promise<string | null> {
  const data = await stripePost("/billing_portal/sessions", {
    customer: customerId,
    return_url: returnUrl,
  });
  return typeof data?.url === "string" ? data.url : null;
}

/** Verifies a Stripe webhook signature header against the raw body.
 * During secret rotation Stripe sends multiple v1 signatures; any one
 * matching (constant-time) accepts. */
export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of signatureHeader.split(",")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === "t") timestamp = value;
    else if (key === "v1" && value) signatures.push(value);
  }
  if (!timestamp || !signatures.length) return false;
  const ageSec = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(ageSec) || ageSec > 300) return false;
  const expected = Buffer.from(
    createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex"),
  );
  return signatures.some((signature) => {
    const candidate = Buffer.from(signature);
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  });
}

/** Cancels a subscription immediately. True if cancelled or already gone. */
export async function cancelStripeSubscription(
  subscriptionId: string,
): Promise<boolean> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !subscriptionId) return false;
  try {
    const res = await fetch(
      `https://api.stripe.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${secret}` },
        signal: AbortSignal.timeout(20_000),
      },
    );
    // 404 = already deleted at Stripe; account deletion can proceed.
    return res.ok || res.status === 404;
  } catch (error) {
    console.error("[stripe] cancel failed:", error);
    return false;
  }
}

/**
 * Cancels every non-terminal subscription for a customer. Used on account
 * deletion so a checkout whose webhook has not landed yet cannot leave an
 * orphan subscription billing a deleted account. True only if the list
 * call succeeded and every cancellation succeeded.
 */
export async function cancelAllStripeSubscriptionsForCustomer(
  customerId: string,
): Promise<boolean> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !customerId) return false;
  try {
    const res = await fetch(
      `https://api.stripe.com/v1/subscriptions?customer=${encodeURIComponent(customerId)}&status=all&limit=100`,
      {
        headers: { Authorization: `Bearer ${secret}` },
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (res.status === 404) return true;
    if (!res.ok) return false;
    const data = (await res.json()) as {
      data?: Array<{ id?: string; status?: string }>;
    };
    const terminal = new Set(["canceled", "incomplete_expired"]);
    for (const sub of data.data ?? []) {
      if (!sub.id || terminal.has(String(sub.status))) continue;
      if (!(await cancelStripeSubscription(sub.id))) return false;
    }
    return true;
  } catch (error) {
    console.error("[stripe] cancel-all failed:", error);
    return false;
  }
}
