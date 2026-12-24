import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPublishJob } from "@/lib/db";
import { approvePublishJob, cancelPublishJob, publishAllowedForChannel } from "@/lib/publishService";
import { planRequiredBody } from "@/lib/plans";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

type Params = { params: Promise<{ id: string }> };

/** Owner approval: the only path from draft to posted/scheduled. */
export async function POST(_req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limited = checkRateLimit(`publish-approve:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const existing = getPublishJob(user.id, id);
  if (existing && existing.status === "pending_approval" && !publishAllowedForChannel(user.id, existing.channel)) {
    return NextResponse.json(planRequiredBody("direct_publishing"), { status: 403 });
  }
  const job = await approvePublishJob(user.id, id);
  if (!job) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ job });
}

export async function DELETE(_req: Request, ctx: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const job = getPublishJob(user.id, id);
  if (!job) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (job.status === "published" || job.status === "publishing") {
    return NextResponse.json({ error: "already_posted" }, { status: 409 });
  }
  // CAS cancel: loses cleanly if a runner claimed the job meanwhile.
  if (!cancelPublishJob(user.id, id)) {
    return NextResponse.json({ error: "already_posted" }, { status: 409 });
  }
  return NextResponse.json({ job: getPublishJob(user.id, id) });
}
