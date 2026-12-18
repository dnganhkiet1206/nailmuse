// Lightweight anti-fraud checks for signup: disposable-email domains and a
// honeypot field that real users never see or fill.
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com",
  "temp-mail.org", "throwawaymail.com", "yopmail.com", "sharklasers.com",
  "getnada.com", "maildrop.cc", "dispostable.com", "fakeinbox.com",
  "trashmail.com", "mintemail.com", "mohmal.com", "emailondeck.com",
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return DISPOSABLE_DOMAINS.has(domain);
}

/** True when the hidden honeypot field was filled (almost certainly a bot). */
export function honeypotTripped(body: Record<string, unknown>): boolean {
  const value = body.companyWebsite;
  return typeof value === "string" && value.trim().length > 0;
}
