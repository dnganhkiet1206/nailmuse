import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { buildLeadsCsv } from "@/lib/csv";
import { listLeads } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

// Leads CSV the owner can keep or move; formula-injection guarded, no
// internal ids. Leads also ride in the full account JSON export.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }
  const limited = checkRateLimit(`leads-export:${user.id}`, 10, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const leads = listLeads(user.id);
  return new NextResponse(buildLeadsCsv(leads), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="polisha-leads.csv"',
      "X-Polisha-Leads-Total": String(leads.length),
    },
  });
}
