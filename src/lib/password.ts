/**
 * Shared password policy. Kept free of Node-only imports so client
 * components can use the same numbers as the API routes.
 *
 * 12 characters follows the OWASP/NIST guidance (8 is the floor, 15 is the
 * recommendation for passwords without MFA). 72 matches bcrypt's byte limit
 * and keeps scrypt hashing cheap.
 */
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 72;

export function passwordPolicyError(
  password: string,
  label = "Password",
): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `${label} must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `${label} must be at most ${MAX_PASSWORD_LENGTH} characters.`;
  }
  return null;
}
