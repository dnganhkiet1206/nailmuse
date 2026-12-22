import { NextResponse } from "next/server";
import { normalizeEmail, normalizeUsPhone } from "@/lib/consent";
import { getJoinOfferBySlug, recordConsentSignup } from "@/lib/db";
import { isDisposableEmail } from "@/lib/abuse";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const limited = checkRateLimit(`join:${slug}:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const offer = getJoinOfferBySlug(slug);
  if (!offer || !offer.enabled) {
    return NextResponse.json({ error: "offer_unavailable" }, { status: 404 });
  }
  const body = await readJsonObject(req, 16_384);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  if (getStr(body, "website", 100)) {
    return NextResponse.json({ ok: true, status: "confirmed", discountCode: "" });
  }
  // Explicit, unchecked-by-default, channel-split consent (TCPA/Klaviyo).
  const smsConsent = body.smsConsent === true;
  const emailConsent = body.emailConsent === true;
  const phoneRaw = getStr(body, "phone", 40);
  const emailRaw = getStr(body, "email", 200);
  const phone = phoneRaw ? normalizeUsPhone(phoneRaw) : "";
  const email = emailRaw ? normalizeEmail(emailRaw) : "";
  if ((phoneRaw && !phone) || (emailRaw && (!email || isDisposableEmail(email)))) {
    return NextResponse.json({ error: "invalid_contact" }, { status: 400 });
  }
  if (!phone && !email) {
    return NextResponse.json({ error: "invalid_contact" }, { status: 400 });
  }
  if ((phone && !smsConsent) || (email && !emailConsent)) {
    return NextResponse.json({ error: "consent_required" }, { status: 400 });
  }
  const source = getStr(body, "source", 40).replace(/[^a-z0-9_-]/gi, "") || "join_page";
  // Double opt-in when we have a working email channel to confirm through.
  const doubleOptIn = Boolean(email) && isEmailConfigured();
  const result = recordConsentSignup({
    salonUserId: offer.userId,
    name: getStr(body, "name", 80),
    phone,
    email,
    discountPercent: offer.discountPercent,
    source,
    doubleOptIn,
    smsConsent,
    emailConsent,
  });
  if (result.status === "pending" && result.confirmToken) {
    void sendEmail({
      to: email,
      subject: `Confirm your ${offer.discountPercent}% welcome offer at ${offer.salonName}`,
      text: `Hi,\n\nTap to confirm you want offers and openings from ${offer.salonName} and reveal your ${offer.discountPercent}% first-visit code:\n${siteUrl()}/join/confirm?token=${result.confirmToken}\n\nNo marketing will be sent before you confirm. If you did not sign up, ignore this email.\n\n— ${offer.salonName}`,
    });
    return NextResponse.json({ ok: true, status: "pending" });
  }
  return NextResponse.json({
    ok: true,
    status: result.status,
    discountCode: result.discountCode,
    discountPercent: offer.discountPercent,
  });
}
