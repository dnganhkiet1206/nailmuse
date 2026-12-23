import { NextResponse } from "next/server";
import {
  AuthBusyError,
  clearSessionCookie,
  getCurrentUser,
  verifyPassword,
} from "@/lib/auth";
import {
  deleteUser,
  getConnectedAccountSecret,
  listConnectedAccounts,
  getActiveCheckoutReservation,
  getBillingInfo,
  getUserWithHash,
} from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import {
  cancelAllStripeSubscriptionsForCustomer,
  cancelStripeSubscription,
  expireCheckoutSession,
  isBillingConfigured,
} from "@/lib/stripe";
import { decryptToken, revokeProviderToken } from "@/lib/publishing";

/**
 * Deletes the account after password confirmation. Any live Stripe
 * subscription is cancelled first — deleting the row alone would keep
 * charging the card every month with no account left to manage it.
 */
export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }
  if (user.isGuest || isDemoEmail(user.email)) {
    return NextResponse.json(
      {
        error: "demo_account",
        message:
          "Demo workspaces can’t be deleted here. They’re cleared automatically after 24 hours.",
      },
      { status: 403 },
    );
  }
  const limited = checkRateLimit(`delete-account:${user.id}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  const password = body ? getStr(body, "password", 200) : "";
  const found = getUserWithHash(user.email);
  let passwordOk = false;
  try {
    passwordOk = Boolean(found && password) && (await verifyPassword(password, found!.passwordHash));
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    throw error;
  }
  if (!found || !password || !passwordOk) {
    return NextResponse.json(
      {
        error: "invalid_password",
        message: "Enter your current password to delete your account.",
      },
      { status: 403 },
    );
  }

  const billing = getBillingInfo(user.id);
  const reservation = getActiveCheckoutReservation(user.id);
  if (
    billing?.stripeSubscriptionId ||
    billing?.stripeCustomerId ||
    reservation?.stripeSessionId
  ) {
    if (!isBillingConfigured()) {
      return NextResponse.json(
        {
          error: "billing_unavailable",
          message:
            "You have an active paid plan but billing is unreachable. Cancel it from Manage billing first, then delete.",
        },
        { status: 503 },
      );
    }
    // Cancel by customer when we have one: it also catches a checkout
    // whose webhook has not landed yet, which the stored subscription
    // id alone would miss and leave billing a deleted account.
    // Expire any open checkout session first so it cannot be paid
    // after the account is gone and mint an orphan subscription.
    if (reservation?.stripeSessionId) {
      const expired = await expireCheckoutSession(reservation.stripeSessionId);
      if (!expired) {
        return NextResponse.json(
          {
            error: "billing_error",
            message:
              "We could not close your open checkout, so the account was not deleted. Try again in a few minutes.",
          },
          { status: 502 },
        );
      }
    }
    const cancelled = billing?.stripeCustomerId
      ? await cancelAllStripeSubscriptionsForCustomer(billing.stripeCustomerId)
      : billing?.stripeSubscriptionId
        ? await cancelStripeSubscription(billing.stripeSubscriptionId)
        : true;
    if (!cancelled) {
      return NextResponse.json(
        {
          error: "billing_error",
          message:
            "We could not cancel your subscription, so the account was not deleted. Cancel from Manage billing and try again.",
        },
        { status: 502 },
      );
    }
  }

  // Revoke OAuth grants at the provider too — deleting local rows alone
  // would leave Meta/Google tokens alive after "delete my account".
  const seenTokens = new Set<string>();
  for (const account of listConnectedAccounts(user.id)) {
    const secret = getConnectedAccountSecret(user.id, account.id);
    if (!secret || seenTokens.has(secret.tokenEncrypted)) continue;
    seenTokens.add(secret.tokenEncrypted);
    try {
      await revokeProviderToken(account.provider, decryptToken(secret.tokenEncrypted));
    } catch { /* best-effort; local deletion still proceeds */ }
  }
  deleteUser(user.id);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
