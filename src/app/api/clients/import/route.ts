import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { applyImportedConsent, createClient, listAllClients, MAX_CLIENTS_PER_SALON, withImmediateTransaction } from "@/lib/db";
import { plausibleLocalToday, todayIso } from "@/lib/dates";
import { getStr, readJsonObject } from "@/lib/http";
import { previewClientImport } from "@/lib/clientImport";
import { isCycleDays } from "@/lib/serviceCycles";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { entitlementsFor, planHasFeature, planRequiredBody } from "@/lib/plans";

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
    // Salon-local today from the browser (validated ±1 day), not UTC.
    plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? todayIso(),
    isCycleDays(cycleRaw) ? cycleRaw : 21,
    existing,
  );

  if (mode === "confirm" && user.isGuest) {
    return NextResponse.json(
      { error: "demo", message: "Create your free account to import real clients — the demo workspace is wiped within 24 hours." },
      { status: 403 },
    );
  }
  if (mode === "confirm" && !planHasFeature(user.plan, "client_import")) {
    return NextResponse.json(planRequiredBody("client_import"), { status: 403 });
  }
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

  // A file of pure duplicates can still carry consent changes — above
  // all opt-outs, which must land even when nobody new is imported.
  const consentRows = preview.rows.filter(
    (r) => r.status === "duplicate" && r.duplicateOfId && r.client,
  );
  if (preview.clients.length === 0 && preview.counts.consentUpdates === 0) {
    return NextResponse.json(
      { error: "no_clients", message: "No new clients to import. Check the preview for duplicates or errors." },
      { status: 400 },
    );
  }
  const clientCap = Math.min(MAX_CLIENTS_PER_SALON, entitlementsFor(user.plan).maxClients);
  if (existing.length + preview.clients.length > clientCap) {
    return NextResponse.json(
      { error: "client_limit", message: `This import would exceed your plan's ${clientCap.toLocaleString("en-US")} clients. Upgrade in Settings → Plan & billing, or delete old clients first.` },
      { status: 413 },
    );
  }
  const { imported, consentUpdated } = withImmediateTransaction(() => {
    let count = 0;
    for (const client of preview.clients) {
      createClient(user.id, client);
      count += 1;
    }
    let updated = 0;
    for (const row of consentRows) {
      if (applyImportedConsent(user.id, row.duplicateOfId as number, row.client as NonNullable<typeof row.client>)) {
        updated += 1;
      }
    }
    return { imported: count, consentUpdated: updated };
  });
  return NextResponse.json({
    imported,
    consentUpdated,
    duplicates: preview.counts.duplicate,
    skipped: preview.counts.error,
    clients: listAllClients(user.id),
  });
}
