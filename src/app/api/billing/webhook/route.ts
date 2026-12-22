import { NextResponse } from "next/server";
import {
  applySubscription,
  findUserIdByStripeCustomer,
  findUserIdByStripeSubscription,
  getBillingEventAt,
  getBillingInfo,
  hasStripeEvent,
  markTrialUsed,
  recordStripeEvent,
  setBillingEventAt,
} from "@/lib/db";
import { readTextCapped } from "@/lib/http";
import { planForPriceId, verifyStripeSignature } from "@/lib/stripe";

export const dynamic = "force-dynamic";

type Json = Record<string, unknown>;

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function obj(value: unknown): Json {
  return value && typeof value === "object" ? (value as Json) : {};
}

/**
 * Stripe is the source of truth for paid plans. Checkout only starts the
 * flow; this webhook (signature-verified, deduplicated, order-guarded) is
 * what actually changes users.plan, including downgrades when a
 * subscription ends.
 */
export async function POST(req: Request) {
  const rawBody = await readTextCapped(req, 512_000);
  if (rawBody === null) {
    return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
  }
  if (!verifyStripeSignature(rawBody, req.headers.get("stripe-signature"))) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  let event: Json;
  try {
    event = JSON.parse(rawBody) as Json;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // Idempotency: Stripe retries deliveries; process each event once.
  // Only record the event AFTER it applied successfully — recording first
  // would make a failed apply permanently unretryable.
  if (hasStripeEvent(str(event.id))) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const type = str(event.type);
  const eventCreated = Number(event.created || 0);
  const object = obj(obj(event.data).object);

  /** Applies a plan change unless a newer billing event already landed. */
  function applyIfNewer(
    userId: number,
    plan: string,
    customerId: string,
    subscriptionId: string,
  ): void {
    if (eventCreated && eventCreated < getBillingEventAt(userId)) {
      console.warn("[stripe] ignoring out-of-order event", type, event.id);
      return;
    }
    applySubscription(userId, plan, customerId, subscriptionId);
    if (eventCreated) setBillingEventAt(userId, eventCreated);
  }

  if (type === "checkout.session.completed") {
    const paymentStatus = str(object.payment_status);
    if (paymentStatus !== "paid" && paymentStatus !== "no_payment_required") {
      return NextResponse.json({ received: true, ignored: "unpaid" });
    }
    const userId = Number(
      str(object.client_reference_id) || str(obj(object.metadata).user_id),
    );
    const plan = str(obj(object.metadata).plan);
    if (userId && (plan === "starter" || plan === "pro")) {
      const billing = getBillingInfo(userId);
      const customerId = str(object.customer);
      if (
        billing?.stripeCustomerId &&
        customerId &&
        billing.stripeCustomerId !== customerId
      ) {
        console.error("[stripe] customer mismatch for user", userId);
        return NextResponse.json({ received: true, ignored: "mismatch" });
      }
      // A completed checkout that carried a trial consumes it now, so
      // cancelling during the trial and subscribing again cannot mint a
      // second one. Metadata was set by our own checkout creation.
      if (Number(str(obj(object.metadata).trial_days)) > 0) {
        markTrialUsed(userId);
      }
      applyIfNewer(userId, plan, customerId, str(object.subscription));
    } else {
      console.error("[stripe] checkout event without user/plan", event.id);
    }
  } else if (
    type === "customer.subscription.updated" ||
    type === "customer.subscription.deleted"
  ) {
    const subscriptionId = str(object.id);
    const customerId = str(object.customer);
    const userId =
      findUserIdByStripeSubscription(subscriptionId) ??
      findUserIdByStripeCustomer(customerId) ??
      (Number(str(obj(object.metadata).user_id)) || null);
    if (userId) {
      const status = str(object.status);
      const items = obj(object.items).data;
      const firstItem = Array.isArray(items) ? obj(items[0]) : {};
      const priceId = str(obj(firstItem.price).id);
      // Only a configured Polisha AI price can grant a paid plan; metadata
      // alone must not (another product on the same Stripe account could
      // otherwise upgrade a Polisha AI account).
      const paidPlan = planForPriceId(priceId) || "free";
      const active =
        type !== "customer.subscription.deleted" &&
        (status === "active" || status === "trialing" || status === "past_due");
      // Any sign the subscription ever trialled (current status, or a
      // trial window on the object — including after conversion or
      // cancellation) stamps the trial as used, regardless of event
      // ordering. This also covers trials started outside checkout.
      if (
        status === "trialing" ||
        Number(object.trial_start) > 0 ||
        Number(object.trial_end) > 0 ||
        Number(str(obj(object.metadata).trial_days)) > 0
      ) {
        markTrialUsed(userId);
      }
      const billing = getBillingInfo(userId);
      applyIfNewer(
        userId,
        active ? paidPlan : "free",
        customerId || billing?.stripeCustomerId || "",
        active ? subscriptionId : "",
      );
    } else {
      console.error("[stripe] subscription event for unknown user", event.id);
    }
  }

  recordStripeEvent(str(event.id));
  return NextResponse.json({ received: true });
}
