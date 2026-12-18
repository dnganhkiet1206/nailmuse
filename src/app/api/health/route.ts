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
export function GET(req: Request) {
  let dbOk = true;
  try {
    getDb().prepare("SELECT 1").get();
  } catch {
    dbOk = false;
  }
  const detailed =
    Boolean(process.env.HEALTH_TOKEN) &&
    req.headers.get("x-health-token") === process.env.HEALTH_TOKEN;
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
    { status: dbOk ? 200 : 503 },
  );
}
