import { log } from "./logger.ts";
import { claimDurableRate } from "./db.ts";
import { trialEmailHash } from "./trial.ts";

/**
 * Transactional email via the Resend HTTP API (no SDK dependency).
 * Configure RESEND_API_KEY and EMAIL_FROM (a verified sender, e.g.
 * "Polisha AI <hello@yourdomain.com>"). Without them, email features report
 * themselves as not configured instead of silently dropping messages.
 */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

/**
 * Whether live AI writing requires a verified email. Only enforced when
 * email sending is configured — otherwise nobody could ever verify and
 * the app would silently degrade to templates for everyone.
 */
export function aiRequiresVerification(emailVerified: boolean): boolean {
  return isEmailConfigured() && !emailVerified;
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return false;
  // One inbox, one daily budget across every sender path (signup,
  // waitlist, join confirmations from many salons, resets): aliases of
  // the same inbox share it, so nobody can email-bomb a victim through
  // Polisha. 20/day is far above any real owner's transactional mail.
  try {
    // Global daily budget: a signup/join flood can never burn the whole
    // Resend quota or turn Polisha into a spam relay. Owner can raise it
    // with EMAIL_DAILY_LIMIT when real volume grows.
    const globalLimit = Math.max(1, Number(process.env.EMAIL_DAILY_LIMIT || 500) || 500);
    if (!claimDurableRate("email-global", globalLimit, 24 * 60 * 60 * 1000)) {
      log.error("email_global_daily_cap", {});
      return false;
    }
    if (!claimDurableRate(`email-to:${trialEmailHash(input.to)}`, 20, 24 * 60 * 60 * 1000)) {
      log.error("email_recipient_daily_cap", {});
      return false;
    }
  } catch { /* limiter failure must not break transactional mail */ }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      log.error("email_provider_error", { status: res.status });
      return false;
    }
    return true;
  } catch (error) {
    log.error("email_send_failed", { message: String(error).slice(0, 300) });
    return false;
  }
}

/** Welcome email: one job — get the owner to create their first week. */
export async function sendWelcomeEmail(
  to: string,
  locale: string,
  appUrl: string,
): Promise<boolean> {
  const vi = locale === "vi";
  return sendEmail({
    to,
    subject: vi
      ? "Chào mừng đến Polisha AI — tạo tuần bài đầu tiên trong 1 phút"
      : "Welcome to Polisha AI — create your first week in 1 minute",
    text: vi
      ? `Chào bạn,\n\nViệc duy nhất cần làm bây giờ: bấm "Tạo tuần của tôi" và Polisha viết sẵn 7 bài đăng cho tiệm.\n\n${appUrl}/app/create\n\nSau đó thử "Lấp ghế trống" khi có ngày vắng, và "Nhắc khách quay lại" để kéo khách cũ về.\n\n— Polisha AI`
      : `Hi there,\n\nOne thing to do now: tap "Create my week" and Polisha writes 7 ready-to-post captions for your salon.\n\n${appUrl}/app/create\n\nThen try "Fill an open chair" on slow days and "Bring clients back" for regulars due for a fill.\n\n— Polisha AI`,
  });
}
