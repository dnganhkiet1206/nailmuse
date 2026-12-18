import { createHash, randomBytes } from "node:crypto";
import { saveEmailVerification } from "./db";
import { isEmailConfigured, sendEmail } from "./email";

export { aiRequiresVerification } from "./email";
import { siteUrl } from "./site";

export const VERIFY_HOURS = 24;

export async function sendVerificationEmail(
  userId: number,
  email: string,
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
    subject: "Verify your Polisha AI email",
    text: [
      "Hi,",
      "",
      `Confirm this email for your Polisha AI account. The link works once and expires in ${VERIFY_HOURS} hours:`,
      "",
      link,
      "",
      "Verifying unlocks live AI writing and keeps password recovery working.",
      "If you did not create a Polisha AI account, ignore this email.",
      "",
      "— Polisha AI",
    ].join("\n"),
  });
}
