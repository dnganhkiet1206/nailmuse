import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAiConfigured } from "@/lib/ai";
import { isEmailConfigured } from "@/lib/email";
import { isBillingConfigured } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/**
 * Liveness probe for deploys and uptime monitors. Public response is
 * minimal; configuration detail requires the HEALTH_TOKEN header so the
 * endpoint does not advertise which integrations are switched on.
 */
// Uptime monitors poll every few seconds; cache the DB probe briefly so a
// monitor (or a flood) cannot turn /api/health into a DB hammer. Failures
// are never cached, so recovery shows up immediately.
let cachedDbOkAt = 0;

function dbHealthy(): boolean {
  if (Date.now() - cachedDbOkAt < 5000) return true;
  try {
    getDb().prepare("SELECT 1").get();
    cachedDbOkAt = Date.now();
    return true;
  } catch {
    return false;
  }
}

function tokenMatches(given: string | null): boolean {
  const expected = process.env.HEALTH_TOKEN;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function GET(req: Request) {
  const dbOk = dbHealthy();
  const detailed = tokenMatches(req.headers.get("x-health-token"));
  return NextResponse.json(
    {
      ok: dbOk,
      time: new Date().toISOString(),
      ...(detailed
        ? {
            db: dbOk ? "ok" : "error",
            ai: isAiConfigured() ? "configured" : "template-mode",
            email: isEmailConfigured() ? "configured" : "not-configured",
            billing: isBillingConfigured() ? "configured" : "not-configured",
          }
        : {}),
    },
    { status: dbOk ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
