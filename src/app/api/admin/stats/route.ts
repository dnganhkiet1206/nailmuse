import { NextResponse } from "next/server";
import { adminTokenMatches } from "@/lib/adminAuth";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { adminStats } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Owner metrics for the trial phase: signups, verification, plans,
 * content created/used, feedback mix, generations this month.
 * Requires the x-health-token header (same secret as detailed health).
 */
export function GET(req: Request) {
  const limited = checkRateLimit(`admin:${clientIp(req)}`, 30, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  if (!adminTokenMatches(req.headers.get("x-health-token"))) {
    return NextResponse.json(
      { error: "unauthorized", message: "Not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(adminStats(), {
    headers: { "Cache-Control": "no-store" },
  });
}
