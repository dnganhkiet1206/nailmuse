/**
 * Ops readiness (env-gated, không khóa thật trong code):
 * - Alert webhook: ALERT_WEBHOOK_URL đặt ở deploy thì sự cố vận hành
 *   (auto-weekly fail…) bắn POST JSON ngắn; chưa đặt = no-op rõ ràng.
 * - CAPTCHA (Cloudflare Turnstile): TURNSTILE_SECRET_KEY đặt ở deploy thì
 *   signup/waitlist bắt buộc token hợp lệ (fail-closed); chưa đặt = tắt,
 *   hành vi cũ nguyên vẹn (honeypot + rate limit vẫn chạy).
 * Không bao giờ gửi secret/PII trong alert; lỗi mạng không làm hỏng luồng
 * chính (alert) nhưng CAPTCHA đã bật mà verify lỗi thì chặn (fail-closed).
 */

export function isAlertConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  const url = env.ALERT_WEBHOOK_URL || "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isCaptchaConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean((env.TURNSTILE_SECRET_KEY || "").trim());
}

// Chống spam alert: cùng một event tối đa 1 lần / 15 phút trong tiến trình.
const lastAlertAt = new Map<string, number>();
export const ALERT_COOLDOWN_MS = 15 * 60_000;

export interface AlertResult {
  sent: boolean;
  reason: "sent" | "not_configured" | "cooldown" | "failed";
}

export async function sendAlert(
  event: string,
  detail: string,
  options: {
    env?: NodeJS.ProcessEnv;
    fetchFn?: typeof fetch;
    now?: number;
  } = {},
): Promise<AlertResult> {
  const env = options.env ?? process.env;
  if (!isAlertConfigured(env)) return { sent: false, reason: "not_configured" };
  const now = options.now ?? Date.now();
  const last = lastAlertAt.get(event) ?? 0;
  if (now - last < ALERT_COOLDOWN_MS) return { sent: false, reason: "cooldown" };
  lastAlertAt.set(event, now);
  try {
    const res = await (options.fetchFn ?? fetch)(env.ALERT_WEBHOOK_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "polisha",
        event: event.slice(0, 80),
        // Detail do code nội bộ viết (không chứa email/token/dữ liệu khách).
        detail: detail.slice(0, 300),
        at: new Date(now).toISOString(),
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok
      ? { sent: true, reason: "sent" }
      : { sent: false, reason: "failed" };
  } catch {
    return { sent: false, reason: "failed" };
  }
}

export interface CaptchaResult {
  ok: boolean;
  /** false = CAPTCHA chưa bật ở deploy này (không yêu cầu token). */
  required: boolean;
  reason: "not_configured" | "verified" | "missing_token" | "rejected" | "verify_failed";
}

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyCaptcha(
  token: string,
  options: {
    env?: NodeJS.ProcessEnv;
    fetchFn?: typeof fetch;
    remoteIp?: string;
  } = {},
): Promise<CaptchaResult> {
  const env = options.env ?? process.env;
  if (!isCaptchaConfigured(env)) {
    return { ok: true, required: false, reason: "not_configured" };
  }
  if (!token || token.length > 2048) {
    return { ok: false, required: true, reason: "missing_token" };
  }
  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY!,
      response: token,
    });
    if (options.remoteIp) body.set("remoteip", options.remoteIp);
    const res = await (options.fetchFn ?? fetch)(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, required: true, reason: "verify_failed" };
    const data = (await res.json().catch(() => null)) as {
      success?: boolean;
    } | null;
    return data?.success === true
      ? { ok: true, required: true, reason: "verified" }
      : { ok: false, required: true, reason: "rejected" };
  } catch {
    // Đã bật CAPTCHA mà không verify được thì chặn — không fail-open.
    return { ok: false, required: true, reason: "verify_failed" };
  }
}

/** Trạng thái ops cho /api/health (chỉ khi có HEALTH_TOKEN). */
export function opsReadiness(env: NodeJS.ProcessEnv = process.env): {
  alerts: "configured" | "not-configured";
  captcha: "configured" | "not-configured";
} {
  return {
    alerts: isAlertConfigured(env) ? "configured" : "not-configured",
    captcha: isCaptchaConfigured(env) ? "configured" : "not-configured",
  };
}
