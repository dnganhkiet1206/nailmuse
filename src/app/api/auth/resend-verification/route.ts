import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isEmailConfigured } from "@/lib/email";
import { readJsonObject } from "@/lib/http";
import { isLocale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { sendVerificationEmail } from "@/lib/verification";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }
  if (user.emailVerified || user.isGuest) {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "email_not_configured", message: "Email sending is not set up yet." },
      { status: 503 },
    );
  }
  const limited = checkRateLimit(`resend-verify:${user.id}`, 3, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  // The body is optional (older callers send none), so a missing or invalid
  // body never blocks a resend.
  const body = await readJsonObject(req);
  const locale = isLocale(body?.locale)
    ? body.locale
    : await getRequestLocale();
  const sent = await sendVerificationEmail(user.id, user.email, locale);
  if (!sent) {
    return NextResponse.json(
      {
        error: "email_send_failed",
        message: "We couldn’t send the email right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
