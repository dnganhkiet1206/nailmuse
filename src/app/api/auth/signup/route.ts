import { NextResponse } from "next/server";
import {
  AuthBusyError,
  attachSessionCookie,
  createSessionForUser,
  getCurrentUser,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from "@/lib/auth";
import { claimDurableRate, convertGuestUser, createUser, getProfile, getUserById, getUserWithHash, updateProfile } from "@/lib/db";
import { honeypotTripped, isDisposableEmail } from "@/lib/abuse";
import { getStr, readJsonObject } from "@/lib/http";
import { isLocale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale.server";
import { passwordPolicyError } from "@/lib/password";
import { sendVerificationEmail } from "@/lib/verification";
import { sendWelcomeEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import { verifyCaptcha } from "@/lib/ops";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { trialEmailHash } from "@/lib/trial";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = checkRateLimit(`signup:${ip}`, 5, 10 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  // Durable daily cap per IP: restart/deploy never resets it. A real
  // salon wifi signing up a few owners a day stays well under this.
  if (!claimDurableRate(`signup-day:${ip}`, 10, 24 * 60 * 60 * 1000)) {
    return rateLimitResponse(3600);
  }

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  if (honeypotTripped(body)) {
    // Pretend success shape without creating anything: bots get no signal.
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  // CAPTCHA env-gated: đã bật mà token thiếu/sai = chặn (fail-closed).
  const captcha = await verifyCaptcha(getStr(body, "captchaToken", 2048), {
    remoteIp: ip,
  });
  if (!captcha.ok) {
    return NextResponse.json(
      { error: "captcha_failed", message: "Please complete the verification and try again." },
      { status: 400 },
    );
  }
  const email = normalizeEmail(getStr(body, "email", 200));
  const password = typeof body.password === "string" ? body.password : "";
  const salonName = getStr(body, "salonName", 120).trim();

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "invalid_email", message: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (isDisposableEmail(email)) {
    return NextResponse.json(
      {
        error: "disposable_email",
        message: "Please use your salon's real email so you can recover your account.",
      },
      { status: 400 },
    );
  }
  const targetLimited = checkRateLimit(
    `signup-target:${trialEmailHash(email)}`, 3, 60 * 60 * 1000,
  );
  if (!targetLimited.ok) return rateLimitResponse(targetLimited.retryAfterSec);
  const passwordError = passwordPolicyError(password);
  if (passwordError) {
    return NextResponse.json(
      { error: "weak_password", message: passwordError },
      { status: 400 },
    );
  }
  if (getUserWithHash(email)) {
    return NextResponse.json(
      {
        error: "email_taken",
        message: "An account with this email already exists. Try logging in.",
      },
      { status: 409 },
    );
  }

  let user;
  try {
    const refRaw = Number(getStr(body, "ref", 20));
    const referrer =
      Number.isInteger(refRaw) && refRaw > 0 ? getUserById(refRaw) : null;
    const referredBy = referrer && !referrer.isGuest ? refRaw : 0;
    const current = await getCurrentUser();
    user = current?.isGuest
      ? convertGuestUser(current.id, email, await hashPassword(password), referredBy)
      : createUser(email, await hashPassword(password), "free", false, referredBy);
    if (!user) throw new Error("guest_already_converted");
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    return NextResponse.json(
      {
        error: "email_taken",
        message: "An account with this email already exists. Try logging in.",
      },
      { status: 409 },
    );
  }

  const locale = isLocale(body.locale)
    ? body.locale
    : await getRequestLocale();
  void sendVerificationEmail(user.id, email, locale);
  void sendWelcomeEmail(email, locale, siteUrl());

  if (salonName) {
    // Merge, never wipe: a converted demo keeps city/services/links.
    const existing = getProfile(user.id);
    updateProfile(user.id, { ...existing, salonName });
  }

  const session = createSessionForUser(user.id);
  const res = NextResponse.json({
    ok: true,
    user: { email: user.email, plan: user.plan },
  });
  attachSessionCookie(res, session.token, session.expiresAt);
  return res;
}
