import { NextResponse } from "next/server";
import {
  consumeEmailChange,
  getOrCreateAppSecret,
} from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  emailChangeTokenHash,
  verifyEmailChangeToken,
} from "@/lib/emailChange";
import { emailChangedNotice } from "@/lib/emailTemplates";
import { getStr, readJsonObject } from "@/lib/http";
import type { Locale } from "@/lib/i18n";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { updateStripeCustomerEmail } from "@/lib/stripe";

/**
 * Confirms an email change from the signed link sent to the new address.
 * Signature + expiry are verified first, then the single-use DB row is
 * consumed atomically (duplicate emails are re-checked in the same
 * transaction). Only a POST from the confirm page's button reaches this,
 * so mail scanners prefetching the link cannot complete the change.
 */
export async function POST(req: Request) {
  const limited = checkRateLimit(
    `email-change-confirm:${clientIp(req)}`,
    10,
    15 * 60 * 1000,
  );
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  const token = body ? getStr(body, "token", 1000) : "";
  const payload = verifyEmailChangeToken(
    token,
    getOrCreateAppSecret("email_change_signing"),
  );
  if (!payload) {
    return NextResponse.json(
      {
        error: "invalid_token",
        message:
          "This email change link is invalid or expired. Request a new one from Settings.",
      },
      { status: 400 },
    );
  }

  const result = consumeEmailChange(
    emailChangeTokenHash(token),
    payload.userId,
    payload.newEmail,
  );
  if (!result.ok) {
    if (result.reason === "email_taken") {
      return NextResponse.json(
        {
          error: "email_taken",
          message:
            "That email now belongs to another account, so your email was not changed.",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "invalid_token",
        message:
          "This email change link is invalid or expired. Request a new one from Settings.",
      },
      { status: 400 },
    );
  }

  const locale: Locale = result.locale === "vi" ? "vi" : "en";
  // Notify the old address that the move completed, and keep Stripe
  // receipts pointed at the new address. Both best-effort: the change
  // itself has already committed.
  await sendEmail({
    to: result.oldEmail,
    ...emailChangedNotice(locale, result.newEmail),
  }).catch(() => false);
  if (result.stripeCustomerId) {
    void updateStripeCustomerEmail(result.stripeCustomerId, result.newEmail);
  }

  return NextResponse.json({ ok: true, email: result.newEmail });
}
