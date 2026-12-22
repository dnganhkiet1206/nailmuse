import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  countClients,
  countContent,
  getProfile,
  listAllClients,
  listAllContent,
  listCampaignLinks,
} from "@/lib/db";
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

  const content = listAllContent(user.id);
  const clients = listAllClients(user.id);
  const contentTotal = countContent(user.id);
  const clientsTotal = countClients(user.id);
  // Honest completeness check: with internal paging this only differs if
  // rows were added/removed mid-export, and then we say so instead of
  // silently shipping a partial file.
  const truncated =
    content.length !== contentTotal || clients.length !== clientsTotal;
  const payload = {
    exportedAt: new Date().toISOString(),
    account: { email: user.email, plan: user.plan },
    profile: getProfile(user.id),
    campaignLinks: listCampaignLinks(user.id, 50),
    content,
    clients,
    contentTotal,
    clientsTotal,
    contentExported: content.length,
    clientsExported: clients.length,
    truncated,
    limits: {
      rowCap: null,
      note: `All content and client rows are included (fetched in internal pages, no total cap). Export requests are rate-limited to ${EXPORT_RATE_LIMIT} per ${EXPORT_RATE_WINDOW_MS / 60000} minutes per account.`,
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
