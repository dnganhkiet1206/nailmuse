import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listConnectedAccounts, listPublishJobs } from "@/lib/db";
import { googleConfig, metaConfig } from "@/lib/publishing";
import { checkRateLimit } from "@/lib/ratelimit";
import { processDuePublishJobs } from "@/lib/publishService";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Opportunistic runner, throttled: opening the queue publishes
  // approved due jobs, but polling cannot burn CPU/DB unbounded.
  if (checkRateLimit(`publish-accounts-run:${user.id}`, 12, 60_000).ok) {
    await processDuePublishJobs(user.id).catch(() => undefined);
  }
  return NextResponse.json({
    configured: { meta: Boolean(metaConfig()), google: Boolean(googleConfig()) },
    accounts: listConnectedAccounts(user.id),
    jobs: listPublishJobs(user.id),
  });
}
