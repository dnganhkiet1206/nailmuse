import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { isValidEmail, normalizeEmail } from "@/lib/auth";
import { getUserWithHash, savePasswordReset } from "@/lib/db";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";

const RESET_MINUTES = 60;

/**
 * Always answers the same way whether or not the email exists, so this
 * endpoint cannot be used to enumerate accounts.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  const email = normalizeEmail(getStr(body, "email", 200));
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "invalid_email", message: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const generic = NextResponse.json({
    ok: true,
    message:
      "If an account exists for that email, a password reset link is on its way.",
  });

  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        error: "email_not_configured",
        message:
          "Password reset email is not set up yet. Please contact support to regain access.",
      },
      { status: 503 },
    );
  }

  const emailLimit = checkRateLimit(`forgot-email:${email}`, 3, 15 * 60 * 1000);
  if (!emailLimit.ok) return generic;
  const found = getUserWithHash(email);
  if (!found || found.user.isGuest) return generic;

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  savePasswordReset(
    tokenHash,
    found.user.id,
    new Date(Date.now() + RESET_MINUTES * 60 * 1000).toISOString(),
  );
  const link = `${siteUrl()}/reset-password?token=${token}`;
  // Fire-and-forget: response timing must not reveal whether the account
  // exists, and a slow email provider must not hang the request.
  void sendEmail({
    to: email,
    subject: "Reset your Polisha AI password",
    text: [
      "Hi,",
      "",
      `Use this link to choose a new Polisha AI password. It expires in ${RESET_MINUTES} minutes and can be used once:`,
      "",
      link,
      "",
      "If you did not ask for this, you can ignore this email — your password stays the same.",
      "",
      "— Polisha AI",
    ].join("\n"),
  });
  return generic;
}
