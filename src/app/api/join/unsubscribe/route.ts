import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

// POST only, same scanner-prefetch reasoning as confirm.
export async function POST(req: Request) {
  const limited = checkRateLimit(`join-unsub:${clientIp(req)}`, 20, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  const ok = body ? unsubscribeByToken(getStr(body, "token", 200)) : false;
  if (!ok) return NextResponse.json({ error: "invalid_token" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
