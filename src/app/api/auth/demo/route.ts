import { NextResponse } from "next/server";
import {
  AuthBusyError,
  attachSessionCookie,
  createSessionForUser,
} from "@/lib/auth";
import { createDemoWorkspace } from "@/lib/demo";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = checkRateLimit(`demo:${ip}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  let user;
  try {
    user = await createDemoWorkspace();
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    throw error;
  }
  const session = createSessionForUser(user.id, 1); // guest: 24h, as advertised
  const res = NextResponse.json({
    ok: true,
    user: { email: user.email, plan: user.plan },
  });
  attachSessionCookie(res, session.token, session.expiresAt);
  return res;
}
