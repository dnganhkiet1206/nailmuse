import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { buildClientsCsv } from "@/lib/csv";
import { countClients, listAllClients } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

// Clients CSV the owner can keep, move to another tool, or re-import into
// Polisha losslessly (email + per-channel consent + timestamps + source).
// Every cell is formula-injection guarded; no tokens/codes/internal ids.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }
  const limited = checkRateLimit(`clients-export:${user.id}`, 10, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const clients = listAllClients(user.id);
  const csv = buildClientsCsv(clients);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="polisha-clients.csv"',
      "X-Polisha-Clients-Total": String(countClients(user.id)),
      "X-Polisha-Clients-Exported": String(clients.length),
    },
  });
}
