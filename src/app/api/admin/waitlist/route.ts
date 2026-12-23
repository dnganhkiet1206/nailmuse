import { NextResponse } from "next/server";
import { adminTokenMatches } from "@/lib/adminAuth";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";
import { buildWaitlistCsv } from "@/lib/csv";
import { countWaitlist, listAllWaitlist } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Waitlist export for inviting trial salons in order. Token required.
 * Exports every signup (paged internally, no total cap) and reports the
 * row count in headers so a partial file can never pass unnoticed.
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
  const rows = listAllWaitlist();
  const total = countWaitlist();
  const truncated = rows.length !== total;
  return new NextResponse(buildWaitlistCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="polisha-waitlist.csv"',
      "Cache-Control": "no-store",
      "X-Polisha-Waitlist-Total": String(total),
      "X-Polisha-Waitlist-Rows": String(rows.length),
      "X-Polisha-Truncated": String(truncated),
    },
  });
}
