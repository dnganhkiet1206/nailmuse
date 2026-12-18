import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBillingInfo } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import { createPortalSession, isBillingConfigured } from "@/lib/stripe";

/** Self-serve plan changes, card updates and cancellation via Stripe. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in first." },
      { status: 401 },
    );
  }
  if (!isBillingConfigured()) {
    return NextResponse.json(
      {
        error: "billing_not_configured",
        message: "Billing is not connected yet.",
      },
      { status: 503 },
    );
  }
  const billing = getBillingInfo(user.id);
  if (!billing?.stripeCustomerId) {
    return NextResponse.json(
      {
        error: "no_billing_account",
        message: "No billing account yet. Choose a paid plan first.",
      },
      { status: 409 },
    );
  }
  const url = await createPortalSession(
    billing.stripeCustomerId,
    `${siteUrl()}/app/settings`,
  );
  if (!url) {
    return NextResponse.json(
      { error: "billing_error", message: "Could not open billing. Try again." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, url });
}
