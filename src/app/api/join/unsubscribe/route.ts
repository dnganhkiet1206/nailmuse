import { NextResponse } from "next/server";
import { unsubscribeByToken, type UnsubscribeChannel } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

// POST only, same scanner-prefetch reasoning as confirm. Channel-split:
// unsubscribing email never silently opts the client out of SMS.
export async function POST(req: Request) {
  const limited = checkRateLimit(`join-unsub:${clientIp(req)}`, 20, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  const rawChannel = body ? getStr(body, "channel", 10) : "";
  const channel: UnsubscribeChannel =
    rawChannel === "email" || rawChannel === "sms" ? rawChannel : "all";
  const ok = body ? unsubscribeByToken(getStr(body, "token", 200), channel) : false;
  if (!ok) return NextResponse.json({ error: "invalid_token" }, { status: 400 });
  return NextResponse.json({ ok: true, channel });
}
