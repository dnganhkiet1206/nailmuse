/**
 * Legal identity for Terms/Privacy, read from site configuration (env) so
 * the real business details are filled in at deploy time — never invented
 * in code. Until a value is set, pages show an explicit placeholder saying
 * it will be updated before paid plans open. See docs/LEGAL_CHECKLIST.md.
 *
 *   LEGAL_BUSINESS_NAME    e.g. "Polisha AI LLC"
 *   LEGAL_CONTACT_EMAIL    e.g. "hello@yourdomain.com"
 *   LEGAL_MAILING_ADDRESS  e.g. "123 Main St, Houston, TX 77002, USA"
 */
export type LegalIdentity = {
  businessName: string | null;
  contactEmail: string | null;
  mailingAddress: string | null;
  /** True only when all three values are configured. */
  complete: boolean;
  /** Env var names still missing (for docs/health checks, not for users). */
  missing: string[];
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed ? trimmed : null;
}

export function legalIdentity(
  env: Record<string, string | undefined> = process.env,
): LegalIdentity {
  const businessName = clean(env.LEGAL_BUSINESS_NAME);
  const rawEmail = clean(env.LEGAL_CONTACT_EMAIL);
  // A malformed email is treated as not configured: showing a broken
  // contact address on a legal page is worse than an honest placeholder.
  const contactEmail = rawEmail && EMAIL_RE.test(rawEmail) ? rawEmail : null;
  const mailingAddress = clean(env.LEGAL_MAILING_ADDRESS);
  const missing: string[] = [];
  if (!businessName) missing.push("LEGAL_BUSINESS_NAME");
  if (!contactEmail) missing.push("LEGAL_CONTACT_EMAIL");
  if (!mailingAddress) missing.push("LEGAL_MAILING_ADDRESS");
  return {
    businessName,
    contactEmail,
    mailingAddress,
    complete: missing.length === 0,
    missing,
  };
}

/** Placeholder copy shown until the real value is configured. EN + VI. */
export const LEGAL_PLACEHOLDERS = {
  businessName: {
    en: "Business name — to be updated before paid plans open",
    vi: "Tên doanh nghiệp — sẽ cập nhật trước khi mở bán",
  },
  contactEmail: {
    en: "Contact email — to be updated before paid plans open",
    vi: "Email liên hệ — sẽ cập nhật trước khi mở bán",
  },
  mailingAddress: {
    en: "Mailing address — to be updated before paid plans open",
    vi: "Địa chỉ liên hệ — sẽ cập nhật trước khi mở bán",
  },
} as const;
