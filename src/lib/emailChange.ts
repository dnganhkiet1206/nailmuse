import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Signed, expiring email-change links.
 *
 * Token format: v1.<base64url payload>.<base64url HMAC-SHA256 signature>
 * The payload binds the link to one account and one new email and carries
 * its own expiry; the signature (keyed by a per-install secret stored in
 * the DB) makes tampering detectable before any DB lookup. A matching
 * single-use row in email_changes (keyed by the token's SHA-256) is still
 * required to consume the link, so links can be revoked by requesting a
 * newer one and can never be replayed.
 */
export const EMAIL_CHANGE_MINUTES = 60;

export interface EmailChangePayload {
  userId: number;
  newEmail: string;
  /** Epoch milliseconds after which the link is dead. */
  expiresAtMs: number;
}

function sign(payloadPart: string, secret: string): string {
  return createHmac("sha256", secret).update(`v1.${payloadPart}`).digest("base64url");
}

export function createEmailChangeToken(
  userId: number,
  newEmail: string,
  secret: string,
  nowMs: number = Date.now(),
): { token: string; tokenHash: string; expiresAt: string } {
  const expiresAtMs = nowMs + EMAIL_CHANGE_MINUTES * 60 * 1000;
  const payload = {
    v: 1,
    uid: userId,
    email: newEmail,
    exp: expiresAtMs,
    nonce: randomBytes(16).toString("hex"),
  };
  const payloadPart = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const token = `v1.${payloadPart}.${sign(payloadPart, secret)}`;
  return {
    token,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    expiresAt: new Date(expiresAtMs).toISOString(),
  };
}

/**
 * Verifies signature and expiry. Returns the bound account/email, or null
 * for anything malformed, tampered, or expired — callers must not reveal
 * which check failed.
 */
export function verifyEmailChangeToken(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): EmailChangePayload | null {
  if (typeof token !== "string" || token.length > 1000) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const [, payloadPart, signature] = parts;
  if (!payloadPart || !signature) return null;
  const expected = Buffer.from(sign(payloadPart, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(
      Buffer.from(payloadPart, "base64url").toString("utf8"),
    ) as Record<string, unknown>;
  } catch {
    return null;
  }
  const userId = Number(payload.uid);
  const newEmail = typeof payload.email === "string" ? payload.email : "";
  const expiresAtMs = Number(payload.exp);
  if (
    payload.v !== 1 ||
    !Number.isInteger(userId) ||
    userId <= 0 ||
    !newEmail ||
    !Number.isFinite(expiresAtMs) ||
    expiresAtMs <= nowMs
  ) {
    return null;
  }
  return { userId, newEmail, expiresAtMs };
}

export function emailChangeTokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
