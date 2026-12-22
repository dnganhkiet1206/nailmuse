import { createHash } from "node:crypto";

/**
 * Trial eligibility is once per account AND once per email identity, so
 * cancelling and subscribing again (or deleting the account and signing
 * up with the same email) never grants a second 14-day free trial.
 *
 * Emails are canonicalized before comparison: case/whitespace are folded,
 * "+tag" aliases collapse to the base inbox, and Gmail's dot-insensitive
 * local part (plus googlemail.com) collapses too. Canonicalization is
 * only for trial eligibility — it never changes the stored account email.
 */
export function canonicalEmailForTrial(email: string): string {
  const normalized = email.trim().toLowerCase();
  const at = normalized.lastIndexOf("@");
  if (at <= 0) return normalized;
  let local = normalized.slice(0, at);
  let domain = normalized.slice(at + 1);
  const plus = local.indexOf("+");
  if (plus > 0) local = local.slice(0, plus);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.replace(/\./g, "");
    domain = "gmail.com";
  }
  return `${local}@${domain}`;
}

/**
 * One-way fingerprint of the canonical email, kept in trial_history even
 * after an account is deleted so the same inbox cannot farm a new trial.
 * Storing the hash (not the address) keeps deleted emails out of the DB.
 */
export function trialEmailHash(email: string): string {
  return createHash("sha256")
    .update(canonicalEmailForTrial(email))
    .digest("hex");
}
