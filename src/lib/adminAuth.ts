import { timingSafeEqual } from "node:crypto";

/** Owner-only endpoints share the HEALTH_TOKEN secret (deploy-generated). */
export function adminTokenMatches(given: string | null): boolean {
  const expected = process.env.HEALTH_TOKEN;
  if (!expected || expected.length < 24 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
