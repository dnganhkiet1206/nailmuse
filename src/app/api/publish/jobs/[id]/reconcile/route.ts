import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPublishJob } from "@/lib/db";
import {
  approvePublishJob,
  confirmPublishJobLive,
} from "@/lib/publishService";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { readJsonObject } from "@/lib/http";

type Params = { params: Promise<{ id: string }> };

/**
 * Owner reconciliation for an uncertain post (response lost mid-publish).
 * "live" closes the job as posted without re-sending — the duplicate-safe
 * path. "missing" is the owner's explicit word that the post is not on
 * the channel, so it goes through the normal approve/retry path (which
 * still reconciles a kept Instagram container before re-posting).
 */
export async function POST(req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limited = checkRateLimit(`publish-reconcile:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const body = await readJsonObject(req, 4096);
  const outcome = body?.outcome;
  if (outcome !== "live" && outcome !== "missing") {
    return NextResponse.json({ error: "invalid_outcome" }, { status: 400 });
  }
  const job = getPublishJob(user.id, id);
  if (!job) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (job.status !== "uncertain") {
    return NextResponse.json({ error: "not_uncertain", job }, { status: 409 });
  }
  const result =
    outcome === "live"
      ? confirmPublishJobLive(user.id, id)
      : await approvePublishJob(user.id, id);
  return NextResponse.json({ job: result });
}
