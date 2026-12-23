import { NextResponse } from "next/server";
import {
  AuthBusyError,
  getCurrentUser,
  isValidEmail,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import {
  deleteEmailChange,
  getOrCreateAppSecret,
  getUserWithHash,
  saveEmailChange,
} from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { isDisposableEmail } from "@/lib/abuse";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import {
  createEmailChangeToken,
  EMAIL_CHANGE_MINUTES,
} from "@/lib/emailChange";
import {
  emailChangeConfirmEmail,
  emailChangeRequestedNotice,
} from "@/lib/emailTemplates";
import { getStr, readJsonObject } from "@/lib/http";
import { isLocale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";

/**
 * Requests an account email change. Nothing changes yet: a signed,
 * expiring, single-use link goes to the NEW address and the account only
 * moves when that link is confirmed. The old address gets a heads-up so
 * an unexpected request is visible immediately.
 */
export async function POST(req: Request) {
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
        message: "Email changes are turned off in the demo workspace.",
      },
      { status: 403 },
    );
  }
  // Env-gated like every other email flow, but say so plainly: without
  // Resend there is no way to prove ownership of the new address.
  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        error: "email_not_configured",
        message:
          "Email sending is not set up yet, so your account email can't be changed right now.",
      },
      { status: 503 },
    );
  }
  const limited = checkRateLimit(`email-change:${user.id}`, 10, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  const newEmail = normalizeEmail(getStr(body, "newEmail", 200));
  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";

  if (!isValidEmail(newEmail)) {
    return NextResponse.json(
      { error: "invalid_email", message: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (isDisposableEmail(newEmail) || isDemoEmail(newEmail)) {
    return NextResponse.json(
      {
        error: "disposable_email",
        message: "Please use your salon's real email so you can recover your account.",
      },
      { status: 400 },
    );
  }
  if (newEmail === normalizeEmail(user.email)) {
    return NextResponse.json(
      {
        error: "same_email",
        message: "That is already your account email.",
      },
      { status: 400 },
    );
  }
  if (!currentPassword) {
    return NextResponse.json(
      { error: "invalid_request", message: "Enter your current password." },
      { status: 400 },
    );
  }
  const found = getUserWithHash(user.email);
  let currentOk = false;
  try {
    currentOk = Boolean(found) && (await verifyPassword(currentPassword, found!.passwordHash));
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    throw error;
  }
  if (!found || !currentOk) {
    return NextResponse.json(
      { error: "invalid_credentials", message: "Current password is incorrect." },
      { status: 401 },
    );
  }
  // Duplicate check after the password check, so this endpoint cannot be
  // used to probe which emails have accounts without owning one.
  const existing = getUserWithHash(newEmail);
  if (existing && existing.user.id !== user.id) {
    return NextResponse.json(
      {
        error: "email_taken",
        message: "An account with this email already exists. Try logging in.",
      },
      { status: 409 },
    );
  }
  // Anti-bombing: cap confirmation mail to any single inbox, whoever asks.
  const targetLimit = checkRateLimit(
    `email-change-target:${newEmail}`,
    3,
    60 * 60 * 1000,
  );
  if (!targetLimit.ok) return rateLimitResponse(targetLimit.retryAfterSec);

  const locale = isLocale(body.locale)
    ? body.locale
    : await getRequestLocale();
  const { token, tokenHash, expiresAt } = createEmailChangeToken(
    user.id,
    newEmail,
    getOrCreateAppSecret("email_change_signing"),
  );
  saveEmailChange(tokenHash, user.id, newEmail, locale, expiresAt);

  const link = `${siteUrl()}/change-email?token=${encodeURIComponent(token)}`;
  const sent = await sendEmail({
    to: newEmail,
    ...emailChangeConfirmEmail(locale, link, EMAIL_CHANGE_MINUTES, user.email),
  });
  if (!sent) {
    // No email, no live link: revoke the pending change and say so.
    deleteEmailChange(tokenHash);
    return NextResponse.json(
      {
        error: "email_send_failed",
        message: "We couldn’t send the email right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
  // Best-effort early warning to the old address.
  void sendEmail({
    to: user.email,
    ...emailChangeRequestedNotice(locale, newEmail, EMAIL_CHANGE_MINUTES),
  });

  return NextResponse.json({
    ok: true,
    pendingEmail: newEmail,
    expiresInMinutes: EMAIL_CHANGE_MINUTES,
  });
}
