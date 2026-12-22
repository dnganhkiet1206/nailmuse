// Client marketing consent (TCPA / CAN-SPAM oriented, code-level).
// A salon may only message clients whose consent_status is "confirmed".
// Consent is captured on the salon's public join page with an unchecked
// checkbox, stored with source + timestamp, double-confirmed by email when
// an email channel is configured, and revocable via unsubscribe link / STOP.

export type ConsentStatus = "unknown" | "pending" | "confirmed" | "opted_out";

export function canMessageClient(status: string): boolean {
  return status === "confirmed";
}

/** Normalize a US phone to +1XXXXXXXXXX, or "" when it is not a valid US number. */
export function normalizeUsPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (ten.length !== 10) return "";
  // NANP: area code and exchange cannot start with 0 or 1.
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(ten)) return "";
  return `+1${ten}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function normalizeEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  return EMAIL_RE.test(email) && email.length <= 200 ? email : "";
}

export function slugifySalon(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "salon";
}

export function discountCodeFor(percent: number, random: string): string {
  return `WELCOME${percent}-${random.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)}`;
}

export function clampDiscountPercent(value: number): number {
  if (!Number.isFinite(value)) return 10;
  return Math.min(50, Math.max(5, Math.round(value)));
}

/** Line appended to auto-posted captions when the join offer is enabled. */
export function joinOfferLine(percent: number, url: string): string {
  return `New here? Get ${percent}% off your first visit — join here: ${url}`;
}
