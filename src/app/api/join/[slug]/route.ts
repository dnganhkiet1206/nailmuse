import { NextResponse } from "next/server";
import { normalizeEmail, normalizeUsPhone } from "@/lib/consent";
import { claimDurableRate, getJoinOfferBySlug, recordConsentSignup } from "@/lib/db";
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
  const offer = getJoinOfferBySlug(slug);
  if (!offer || !offer.enabled) {
    return NextResponse.json({ error: "offer_unavailable" }, { status: 404 });
  }
  // Per-salon daily ceiling: distributed IPs cannot fill a victim salon
  // with fake clients. 100/day is far above a real QR counter.
  if (!claimDurableRate(`join-salon-day:${offer.userId}`, 100, 24 * 60 * 60 * 1000)) {
    return rateLimitResponse(3600);
  }
  const limited = checkRateLimit(`join:${slug}:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 16_384);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  if (getStr(body, "website", 100)) {
    return NextResponse.json({ ok: true, status: "confirmed", discountCode: "" });
  }
  // Explicit, unchecked-by-default, channel-split consent (TCPA/Klaviyo).
  const smsConsent = body.smsConsent === true;
  const emailConsent = body.emailConsent === true;
  // Only the ticked channel's contact is kept; the other is dropped
  // before validation, rate limits and storage.
  const phoneRaw = smsConsent ? getStr(body, "phone", 40) : "";
  const emailRaw = emailConsent ? getStr(body, "email", 200) : "";
  const phone = phoneRaw ? normalizeUsPhone(phoneRaw) : "";
  const email = emailRaw ? normalizeEmail(emailRaw) : "";
  if ((phoneRaw && !phone) || (emailRaw && (!email || isDisposableEmail(email)))) {
    return NextResponse.json({ error: "invalid_contact" }, { status: 400 });
  }
  if (!phone && !email) {
    return NextResponse.json({ error: "invalid_contact" }, { status: 400 });
  }
  // Per-target ceilings stop email/SMS bombing one victim from many IPs.
  if (email) {
    const target = checkRateLimit(`join-email:${slug}:${email}`, 3, 60 * 60 * 1000);
    if (!target.ok) return rateLimitResponse(target.retryAfterSec);
  }
  if (phone) {
    const target = checkRateLimit(`join-phone:${slug}:${phone}`, 3, 60 * 60 * 1000);
    if (!target.ok) return rateLimitResponse(target.retryAfterSec);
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
  // Points card: a brand-new client gets her card link right away
  // (loyalty is not marketing consent). When an email confirmation is
  // pending the link is withheld — confirmation rotates the token to
  // the verified inbox, so a pre-confirm link would die anyway.
  const cardPath = result.cardToken && !result.confirmToken ? `/card/${result.cardToken}` : "";
  if (result.confirmToken) {
    void sendEmail({
      to: email,
      subject: "Confirm your welcome offer", // fixed subject: salon name is owner-controlled, body only
      text: `Hi,\n\nTap to confirm you want offers and openings from ${offer.salonName} and reveal your ${offer.discountPercent}% first-visit code:\n${siteUrl()}/join/confirm?token=${result.confirmToken}\n\nNo marketing will be sent before you confirm. If you did not sign up, ignore this email.\n\n— ${offer.salonName}`,
    });
    return NextResponse.json({ ok: true, status: "pending" });
  }
  return NextResponse.json({
    ok: true,
    status: result.status,
    // A code is revealed only after a channel is verified (email confirm
    // or SMS double opt-in). Pending signups never mint usable codes for
    // fake numbers/inboxes.
    discountCode: result.status === "confirmed" ? result.discountCode : "",
    discountPercent: offer.discountPercent,
    cardPath,
  });
}
