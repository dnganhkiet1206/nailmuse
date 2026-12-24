import { NextResponse } from "next/server";
import { confirmConsentByToken } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

// POST only: email scanners prefetching the link must not confirm consent.
export async function POST(req: Request) {
  const limited = checkRateLimit(`join-confirm:${clientIp(req)}`, 20, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  const result = body ? confirmConsentByToken(getStr(body, "token", 200)) : null;
  if (!result) return NextResponse.json({ error: "invalid_token" }, { status: 400 });
  const { cardToken, ...rest } = result;
  return NextResponse.json({
    ok: true,
    ...rest,
    cardPath: cardToken ? `/card/${cardToken}` : "",
  });
}
