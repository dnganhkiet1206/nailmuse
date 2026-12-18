import { log } from "./logger.ts";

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
