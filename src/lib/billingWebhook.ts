import {
  applySubscription,
  completeCheckoutReservation,
  deleteStripeEvent,
  getActiveCheckoutReservation,
  expireCheckoutReservationBySession,
  findUserIdByStripeCharge,
  findUserIdByStripeCustomer,
  findUserIdByStripeSubscription,
  getBillingEventAt,
  getBillingPastDueSince,
  getBillingInfo,
  getCheckoutReservation,
  getCheckoutReservationBySession,
  markTrialUsed,
  recordStripeEvent,
  setBillingEventAt,
  setBillingPastDueSince,
  setStripeChargeId,
  withImmediateTransaction,
} from "./db.ts";
import { readTextCapped } from "./http.ts";
import { planForPriceId, verifyStripeSignature } from "./stripe.ts";


type Json = Record<string, unknown>;

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function obj(value: unknown): Json {
  return value && typeof value === "object" ? (value as Json) : {};
}

/**
 * Stripe is the source of truth for paid plans. Checkout only starts the
 * flow; this webhook (signature-verified) is what actually changes
 * users.plan.
 *
 * Atomicity: dedup + identity checks + apply run in ONE BEGIN IMMEDIATE
 * transaction, so concurrent redeliveries cannot double-apply and a
 * failed apply rolls the dedup row back (Stripe can retry).
 *
 * Identity is strict: a checkout completion must match a reservation we
 * claimed (session id + reservation metadata + user + plan from the
 * reservation, never from event metadata alone), and a subscription
 * event must match the user's current customer/subscription identifiers
 * before it may change or downgrade the plan.
 */
export interface WebhookResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handleStripeWebhook(req: Request): Promise<WebhookResult> {
  const rawBody = await readTextCapped(req, 512_000);
  if (rawBody === null) {
    return { status: 413, body: { error: "payload_too_large" } };
  }
  if (!verifyStripeSignature(rawBody, req.headers.get("stripe-signature"))) {
    return { status: 400, body: { error: "invalid_signature" } };
  }

  let event: Json;
  try {
    event = JSON.parse(rawBody) as Json;
  } catch {
    return { status: 400, body: { error: "invalid_json" } };
  }

  const eventId = str(event.id);
  const type = str(event.type);
  const eventCreated = Number(event.created || 0);
  const object = obj(obj(event.data).object);

  const outcome = withImmediateTransaction((): string => {
    // Dedup inside the transaction: insert-first, roll back on throw.
    if (eventId && !recordStripeEvent(eventId)) return "duplicate";

    function applyIfNewer(
      userId: number,
      plan: string,
      customerId: string,
      subscriptionId: string,
      markTrial = false,
    ): boolean {
      const watermark = getBillingEventAt(userId);
      const current = getBillingInfo(userId);
      if (eventCreated && eventCreated < watermark) {
        console.warn("[stripe] ignoring out-of-order event", type, eventId);
        return false;
      }
      // Same-second ordering is ambiguous: a delayed active event must
      // not resurrect a plan already cancelled in that second.
      if (
        eventCreated && eventCreated === watermark && watermark > 0 &&
        plan !== "free" && current?.plan === "free"
      ) return false;
      if (markTrial) markTrialUsed(userId);
      applySubscription(userId, plan, customerId, subscriptionId);
      if (eventCreated) setBillingEventAt(userId, eventCreated);
      return true;
    }

    if (type === "checkout.session.expired") {
      expireCheckoutReservationBySession(str(object.id));
      return "expired";
    }

    if (type === "checkout.session.completed") {
      const paymentStatus = str(object.payment_status);
      if (paymentStatus !== "paid" && paymentStatus !== "no_payment_required") {
        return "unpaid";
      }
      // Strict identity: subscription mode, non-empty customer +
      // subscription, and a reservation we claimed for this session.
      const sessionId = str(object.id);
      const customerId = str(object.customer);
      const subscriptionId = str(object.subscription);
      if (
        str(object.mode) !== "subscription" ||
        !sessionId ||
        !customerId ||
        !subscriptionId
      ) {
        console.error("[stripe] checkout identity incomplete", eventId);
        return "identity";
      }
      const reservation =
        getCheckoutReservationBySession(sessionId) ??
        getCheckoutReservation(str(obj(object.metadata).reservation_id));
      if (
        !reservation ||
        (reservation.stripeSessionId &&
          reservation.stripeSessionId !== sessionId)
      ) {
        console.error("[stripe] checkout without matching reservation", eventId);
        return "identity";
      }
      const userId = reservation.userId;
      const metaUserId = Number(
        str(object.client_reference_id) || str(obj(object.metadata).user_id),
      );
      if (metaUserId && metaUserId !== userId) {
        console.error("[stripe] checkout user mismatch", eventId);
        return "identity";
      }
      const billing = getBillingInfo(userId);
      if (!billing) return "identity";
      if (
        billing.stripeCustomerId &&
        billing.stripeCustomerId !== customerId &&
        reservation.stripeCustomerId !== customerId
      ) {
        console.error("[stripe] customer mismatch for user", userId);
        return "identity";
      }
      if (reservation.status === "completed") {
        return billing.stripeSubscriptionId === subscriptionId
          ? "duplicate_reservation"
          : "stale_reservation";
      }
      if (reservation.status !== "active") {
        const active = getActiveCheckoutReservation(userId);
        if ((active && active.id !== reservation.id) ||
            (billing.stripeSubscriptionId && billing.stripeSubscriptionId !== subscriptionId)) {
          return "stale_reservation";
        }
      }
      // Plan comes from the reservation we claimed, never event metadata.
      const plan = reservation.plan;
      if (plan !== "starter" && plan !== "pro") return "identity";
      const applied = applyIfNewer(userId, plan, customerId, subscriptionId, reservation.trialDays > 0);
      if (applied) completeCheckoutReservation(reservation.id);
      return "applied";
    }

    if (type === "invoice.paid" || type === "charge.succeeded") {
      const customerId = str(object.customer);
      const chargeId = type === "invoice.paid" ? str(object.charge) : str(object.id);
      const userId = customerId ? findUserIdByStripeCustomer(customerId) : null;
      if (userId && chargeId) {
        // Watermark guard: a late invoice.paid for an OLD charge must not
        // overwrite the current charge id, or the real charge's refund
        // would look "stale" and never downgrade the plan.
        if (eventCreated && eventCreated < getBillingEventAt(userId)) {
          return "stale_charge_event";
        }
        setStripeChargeId(userId, chargeId);
        if (eventCreated) setBillingEventAt(userId, eventCreated);
      }
      return "recorded";
    }

    if (type === "charge.refunded") {
      const customerId = str(object.customer);
      const amount = Number(object.amount || 0);
      const refunded = Number(object.amount_refunded || 0);
      if (!customerId || amount <= 0 || refunded < amount * 0.9) return "ignored";
      const userId = findUserIdByStripeCustomer(customerId);
      if (!userId) return "identity";
      const billing = getBillingInfo(userId);
      if (!billing) return "identity";
      // Old charge refund must not kill a newer subscription; keep sub id
      // so checkout cannot create a second live subscription.
      if (billing.stripeChargeId && str(object.id) && billing.stripeChargeId !== str(object.id)) return "stale_charge";
      applyIfNewer(userId, "free", customerId, billing.stripeSubscriptionId);
      return "applied";
    }

    if (type === "charge.dispute.created") {
      const userId = findUserIdByStripeCharge(str(object.charge));
      if (!userId) return "identity";
      const billing = getBillingInfo(userId);
      if (!billing) return "identity";
      applyIfNewer(userId, "free", billing.stripeCustomerId, billing.stripeSubscriptionId);
      return "applied";
    }

    if (
      type === "customer.subscription.updated" ||
      type === "customer.subscription.deleted"
    ) {
      const subscriptionId = str(object.id);
      const customerId = str(object.customer);
      if (!subscriptionId || !customerId) {
        console.error("[stripe] subscription identity incomplete", eventId);
        return "identity";
      }
      const bySubscription = findUserIdByStripeSubscription(subscriptionId);
      const byCustomer = findUserIdByStripeCustomer(customerId);
      if (bySubscription && byCustomer && bySubscription !== byCustomer) {
        console.error("[stripe] subscription/customer owner mismatch", eventId);
        return "identity";
      }
      const userId = bySubscription ?? byCustomer;
      if (!userId) {
        // Metadata alone never identifies a user for plan changes.
        console.error("[stripe] subscription event for unknown user", eventId);
        return "identity";
      }
      const billing = getBillingInfo(userId);
      if (!billing) return "identity";
      if (
        billing.stripeCustomerId &&
        billing.stripeCustomerId !== customerId
      ) {
        console.error("[stripe] subscription customer mismatch", eventId);
        return "identity";
      }
      // Only the CURRENT subscription may change/downgrade the plan. An
      // old subscription's deletion must not cancel a newer one. (When
      // no current sub is stored yet — checkout webhook still in flight
      // — a customer-matched event may establish it.)
      const isCurrent =
        !billing.stripeSubscriptionId ||
        billing.stripeSubscriptionId === subscriptionId;
      if (!isCurrent) return "stale_subscription";

      const status = str(object.status);
      const items = obj(object.items).data;
      const firstItem = Array.isArray(items) ? obj(items[0]) : {};
      const priceId = str(obj(firstItem.price).id);
      if (status === "past_due" && type !== "customer.subscription.deleted") {
        const since = getBillingPastDueSince(userId);
        if (!since && eventCreated) setBillingPastDueSince(userId, eventCreated);
        const graceExpired =
          since > 0 && eventCreated > since + 7 * 24 * 3600;
        if (!graceExpired) {
          // Grace period: keep the paid plan while Stripe retries the
          // card, but the clock is running (7 days, then downgrade).
          if (eventCreated) setBillingEventAt(userId, eventCreated);
          return "past_due_grace";
        }
        applyIfNewer(userId, "free", customerId, subscriptionId);
        return "applied";
      }
      if (status === "active" || status === "trialing") {
        setBillingPastDueSince(userId, 0);
      }
      const active =
        type !== "customer.subscription.deleted" &&
        (status === "active" || status === "trialing");
      const hasTrial =
        status === "trialing" ||
        Number(object.trial_start) > 0 ||
        Number(object.trial_end) > 0 ||
        Number(str(obj(object.metadata).trial_days)) > 0;
      if (!active) {
        applyIfNewer(userId, "free", customerId, type === "customer.subscription.deleted" ? "" : subscriptionId, hasTrial);
        return "applied";
      }
      // Only a configured Polisha price grants a paid plan. An unknown
      // price on an active subscription keeps the current plan instead
      // of downgrading a paying customer to free.
      const paidPlan = planForPriceId(priceId);
      if (!paidPlan) {
        console.warn("[stripe] unknown price, keeping plan", eventId);
        return "unknown_price";
      }
      applyIfNewer(userId, paidPlan, customerId, subscriptionId, hasTrial);
      return "applied";
    }

    return "ignored";
  });

  if (["identity", "unpaid", "unknown_price"].includes(outcome)) {
    // These can become applicable after config/race fixes or async
    // payment completion; do not burn the event ID forever.
    deleteStripeEvent(eventId);
  }
  return {
    status: 200,
    body:
      outcome === "duplicate"
        ? { received: true, duplicate: true }
        : { received: true, outcome },
  };
}
