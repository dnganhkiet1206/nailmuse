import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
} from "@/lib/auth";
import { createDemoWorkspace } from "@/lib/demo";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = checkRateLimit(`demo:${ip}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const user = await createDemoWorkspace();
  const session = createSessionForUser(user.id, 1); // guest: 24h, as advertised
  const res = NextResponse.json({
    ok: true,
    user: { email: user.email, plan: user.plan },
  });
  attachSessionCookie(res, session.token, session.expiresAt);
  return res;
}
