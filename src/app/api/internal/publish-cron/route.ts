import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { processDuePublishJobs } from "@/lib/publishService";

/**
 * Internal cron runner: call every minute from the VPS crontab with
 * `Authorization: Bearer $PUBLISH_CRON_SECRET`. Env-gated: without the
 * secret the endpoint is disabled. Only owner-approved due jobs run.
 */
export async function POST(req: Request) {
  const secret = process.env.PUBLISH_CRON_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const summary = await processDuePublishJobs();
  return NextResponse.json({ ok: true, ...summary });
}
