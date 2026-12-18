import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isEmailConfigured } from "@/lib/email";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { sendVerificationEmail } from "@/lib/verification";

export async function POST() {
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
  void sendVerificationEmail(user.id, user.email);
  return NextResponse.json({ ok: true });
}
