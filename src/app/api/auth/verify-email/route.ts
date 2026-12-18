import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { consumeEmailVerification } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const limited = checkRateLimit(`verify:${clientIp(req)}`, 10, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  const token = body ? getStr(body, "token", 200) : "";
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json(
      { error: "invalid_token", message: "This verification link is invalid or expired." },
      { status: 400 },
    );
  }
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const userId = consumeEmailVerification(tokenHash);
  if (!userId) {
    return NextResponse.json(
      { error: "invalid_token", message: "This verification link is invalid or expired. Request a new one from the app." },
      { status: 400 },
    );
  }
  return NextResponse.json({ ok: true });
}
