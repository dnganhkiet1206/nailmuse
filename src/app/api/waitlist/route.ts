import { NextResponse } from "next/server";
import { addToWaitlist } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { isDisposableEmail } from "@/lib/abuse";
import { sendEmail } from "@/lib/email";
import { verifyCaptcha } from "@/lib/ops";
import { siteUrl } from "@/lib/site";
import { trialEmailHash } from "@/lib/trial";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const limited = checkRateLimit(`waitlist:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (getStr(body, "website", 100)) {
    return NextResponse.json({ ok: true }); // honeypot: pretend success
  }
  // CAPTCHA env-gated: chưa đặt TURNSTILE_SECRET_KEY = tắt, hành vi cũ.
  const captcha = await verifyCaptcha(getStr(body, "captchaToken", 2048), {
    remoteIp: clientIp(req),
  });
  if (!captcha.ok) {
    return NextResponse.json(
      { error: "captcha_failed", message: "Please complete the verification and try again." },
      { status: 400 },
    );
  }
  const email = getStr(body, "email", 200).trim();
  if (!EMAIL_RE.test(email) || isDisposableEmail(email)) {
    return NextResponse.json(
      { error: "invalid_email", message: "Please enter a valid email." },
      { status: 400 },
    );
  }
  const targetLimited = checkRateLimit(
    `waitlist-target:${trialEmailHash(email)}`, 3, 60 * 60 * 1000,
  );
  if (!targetLimited.ok) return rateLimitResponse(targetLimited.retryAfterSec);
  const salonName = getStr(body, "salonName", 80);
  const added = addToWaitlist(email, salonName, getStr(body, "city", 80));
  if (added) {
    void sendEmail({
      to: email,
      subject: "You're on the Polisha AI trial list 💅",
      text: `Hi${salonName ? ` ${salonName}` : ""},\n\nYou're on the list for a 14-day free trial of Polisha AI — marketing that fills chairs for nail salons.\n\nWhile you wait, try the free tools: ${siteUrl()}/free-tools\n\nWe'll email you when your spot opens.\n\n— Polisha AI`,
    });
  }
  return NextResponse.json({ ok: true, added });
}
