import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createClient, listAllClients, listClients, withImmediateTransaction } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { previewClientImport } from "@/lib/clientImport";
import { isCycleDays } from "@/lib/serviceCycles";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

// Two-step import: mode "preview" (default) parses and classifies every row
// without writing; the owner reviews valid/duplicate/error rows and only
// mode "confirm" writes. Confirm re-parses server-side — client-supplied
// rows are never trusted — and inserts in one transaction.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`clients-import:${user.id}`, 20, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const text = getStr(body, "text", 200_000);
  if (!text.trim()) {
    return NextResponse.json(
      { error: "empty", message: "Paste your client list first." },
      { status: 400 },
    );
  }
  const mode = body.mode === "confirm" ? "confirm" : "preview";
  const cycleRaw = Number(body.cycleDays);
  const existing = listAllClients(user.id);
  const preview = previewClientImport(
    text,
    new Date().toISOString().slice(0, 10),
    isCycleDays(cycleRaw) ? cycleRaw : 21,
    existing,
  );

  if (mode === "preview") {
    if (preview.rows.length === 0) {
      return NextResponse.json(
        { error: "no_clients", message: "No client names found. One client per line works best." },
        { status: 400 },
      );
    }
    // Cap the echoed rows; counts stay exact for very large pastes.
    const MAX_ROWS = 600;
    return NextResponse.json({
      preview: {
        counts: preview.counts,
        rows: preview.rows.slice(0, MAX_ROWS),
        truncated: preview.rows.length > MAX_ROWS,
      },
    });
  }

  if (preview.clients.length === 0) {
    return NextResponse.json(
      { error: "no_clients", message: "No new clients to import. Check the preview for duplicates or errors." },
      { status: 400 },
    );
  }
  const imported = withImmediateTransaction(() => {
    let count = 0;
    for (const client of preview.clients) {
      createClient(user.id, client);
      count += 1;
    }
    return count;
  });
  return NextResponse.json({
    imported,
    duplicates: preview.counts.duplicate,
    skipped: preview.counts.error,
    clients: listClients(user.id),
  });
}
