import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listConnectedAccounts, listPublishJobs } from "@/lib/db";
import { googleConfig, metaConfig } from "@/lib/publishing";
import { processDuePublishJobs } from "@/lib/publishService";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Opportunistic runner: opening the queue publishes approved due jobs.
  await processDuePublishJobs(user.id).catch(() => undefined);
  return NextResponse.json({
    configured: { meta: Boolean(metaConfig()), google: Boolean(googleConfig()) },
    accounts: listConnectedAccounts(user.id),
    jobs: listPublishJobs(user.id),
  });
}
