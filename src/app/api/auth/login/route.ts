import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import { getUserWithHash } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(getStr(body, "email", 200));
  const password = typeof body.password === "string" ? body.password : "";

  const ip = clientIp(req);
  const ipLimit = checkRateLimit(`login-ip:${ip}`, 30, 5 * 60 * 1000);
  if (!ipLimit.ok) return rateLimitResponse(ipLimit.retryAfterSec);
  const pairLimit = checkRateLimit(`login-pair:${ip}:${email}`, 8, 5 * 60 * 1000);
  if (!pairLimit.ok) return rateLimitResponse(pairLimit.retryAfterSec);

  if (!email || !password) {
    return NextResponse.json(
      { error: "invalid_request", message: "Email and password are required." },
      { status: 400 },
    );
  }

  const found = getUserWithHash(email);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return NextResponse.json(
      {
        error: "invalid_credentials",
        message: "Email or password is incorrect.",
      },
      { status: 401 },
    );
  }

  const session = createSessionForUser(found.user.id);
  const res = NextResponse.json({
    ok: true,
    user: { email: found.user.email, plan: found.user.plan },
  });
  attachSessionCookie(res, session.token, session.expiresAt);
  return res;
}
