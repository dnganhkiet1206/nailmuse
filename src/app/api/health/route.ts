import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAiConfigured } from "@/lib/ai";
import { isEmailConfigured } from "@/lib/email";
import { isBillingConfigured } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Liveness/readiness probe for deploys and uptime monitors. */
export function GET() {
  let dbOk = true;
  try {
    getDb().prepare("SELECT 1").get();
  } catch {
    dbOk = false;
  }
  return NextResponse.json(
    {
      ok: dbOk,
      db: dbOk ? "ok" : "error",
      ai: isAiConfigured() ? "configured" : "template-mode",
      email: isEmailConfigured() ? "configured" : "not-configured",
      billing: isBillingConfigured() ? "configured" : "not-configured",
      time: new Date().toISOString(),
    },
    { status: dbOk ? 200 : 503 },
  );
}
