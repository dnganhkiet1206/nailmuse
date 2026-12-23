import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { countClients, countContent, exportUserData } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

// The only limit on this endpoint: how often an account may export.
// There is no row cap — content and clients are paged through in full.
const EXPORT_RATE_LIMIT = 10;
const EXPORT_RATE_WINDOW_MS = 5 * 60 * 1000;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const limited = checkRateLimit(
    `export:${user.id}`,
    EXPORT_RATE_LIMIT,
    EXPORT_RATE_WINDOW_MS,
  );
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const data = exportUserData(user.id);
  const content = data.content;
  const clients = data.clients;
  const contentTotal = countContent(user.id);
  const clientsTotal = countClients(user.id);
  // Honest completeness check: with internal paging this only differs if
  // rows were added/removed mid-export, and then we say so instead of
  // silently shipping a partial file.
  const truncated =
    content.length !== contentTotal || clients.length !== clientsTotal;
  const payload = {
    exportedAt: new Date().toISOString(),
    ...data,
    contentTotal,
    clientsTotal,
    contentExported: content.length,
    clientsExported: clients.length,
    truncated,
    limits: {
      rowCap: null,
      note: `All owner rows listed in this file are included with safe columns only (no password/session/OAuth/confirm tokens or media blobs). Export requests are rate-limited to ${EXPORT_RATE_LIMIT} per ${EXPORT_RATE_WINDOW_MS / 60000} minutes per account.`,
    },
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="polisha-export.json"',
      "X-Polisha-Content-Total": String(contentTotal),
      "X-Polisha-Content-Exported": String(content.length),
      "X-Polisha-Clients-Total": String(clientsTotal),
      "X-Polisha-Clients-Exported": String(clients.length),
      "X-Polisha-Truncated": String(truncated),
    },
  });
}
