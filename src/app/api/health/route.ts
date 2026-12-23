import { NextResponse } from "next/server";
import { adminTokenMatches } from "@/lib/adminAuth";
import { getDb } from "@/lib/db";
import { isAiConfigured } from "@/lib/ai";
import { isEmailConfigured } from "@/lib/email";
import { isBillingConfigured } from "@/lib/stripe";
import { opsReadiness } from "@/lib/ops";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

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

export function GET(req: Request) {
  const dbOk = dbHealthy();
  const token = req.headers.get("x-health-token");
  const detailed = Boolean(token) && checkRateLimit(`health-detail:${clientIp(req)}`,30,15*60*1000).ok && adminTokenMatches(token);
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
            ...opsReadiness(),
          }
        : {}),
    },
    { status: dbOk ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
