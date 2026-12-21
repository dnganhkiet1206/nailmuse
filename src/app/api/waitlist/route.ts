import { NextResponse } from "next/server";
import { addToWaitlist } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { isDisposableEmail } from "@/lib/abuse";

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
  const email = getStr(body, "email", 200).trim();
  if (!EMAIL_RE.test(email) || isDisposableEmail(email)) {
    return NextResponse.json(
      { error: "invalid_email", message: "Please enter a valid email." },
      { status: 400 },
    );
  }
  const added = addToWaitlist(
    email,
    getStr(body, "salonName", 80),
    getStr(body, "city", 80),
  );
  return NextResponse.json({ ok: true, added });
}
