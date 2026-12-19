import { createHash, randomBytes } from "node:crypto";
import { saveEmailVerification } from "./db";
import type { Locale } from "./i18n";
import { verificationEmail } from "./emailTemplates";
import { isEmailConfigured, sendEmail } from "./email";

export { aiRequiresVerification } from "./email";
import { siteUrl } from "./site";

export const VERIFY_HOURS = 24;

export async function sendVerificationEmail(
  userId: number,
  email: string,
  locale: Locale = "en",
): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  saveEmailVerification(
    tokenHash,
    userId,
    new Date(Date.now() + VERIFY_HOURS * 60 * 60 * 1000).toISOString(),
  );
  const link = `${siteUrl()}/verify-email?token=${token}`;
  return sendEmail({
    to: email,
    ...verificationEmail(locale, link, VERIFY_HOURS),
  });
}
