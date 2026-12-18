import { NextResponse } from "next/server";
import {
  applySubscription,
  findUserIdByStripeCustomer,
  findUserIdByStripeSubscription,
  getBillingInfo,
} from "@/lib/db";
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
 * flow; this webhook (signature-verified) is what actually changes
 * users.plan, including downgrades when a subscription ends.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  if (!verifyStripeSignature(rawBody, req.headers.get("stripe-signature"))) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  let event: Json;
  try {
    event = JSON.parse(rawBody) as Json;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const type = str(event.type);
  const object = obj(obj(event.data).object);

  if (type === "checkout.session.completed") {
    const userId = Number(
      str(object.client_reference_id) || str(obj(object.metadata).user_id),
    );
    const plan = str(obj(object.metadata).plan);
    if (userId && (plan === "starter" || plan === "pro")) {
      applySubscription(
        userId,
        plan,
        str(object.customer),
        str(object.subscription),
      );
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
      const paidPlan =
        planForPriceId(priceId) || str(obj(object.metadata).plan) || "free";
      const active =
        type !== "customer.subscription.deleted" &&
        (status === "active" || status === "trialing" || status === "past_due");
      const billing = getBillingInfo(userId);
      applySubscription(
        userId,
        active ? paidPlan : "free",
        customerId || billing?.stripeCustomerId || "",
        active ? subscriptionId : "",
      );
    }
  }

  return NextResponse.json({ received: true });
}
