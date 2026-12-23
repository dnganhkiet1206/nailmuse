import { NextResponse } from "next/server";
import {
  AuthBusyError,
  attachSessionCookie,
  createSessionForUser,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import { getUserWithHash } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  // Limit before parsing the body so floods cost us almost nothing.
  const ip = clientIp(req);
  const ipLimit = checkRateLimit(`login-ip:${ip}`, 10, 5 * 60 * 1000);
  if (!ipLimit.ok) return rateLimitResponse(ipLimit.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const email = normalizeEmail(getStr(body, "email", 200));
  const password = typeof body.password === "string" ? body.password : "";

  const pairLimit = checkRateLimit(`login-pair:${ip}:${email}`, 8, 5 * 60 * 1000);
  if (!pairLimit.ok) return rateLimitResponse(pairLimit.retryAfterSec);
  // Per-account ceiling regardless of source IP (credential stuffing with
  // rotating IPs). Generous enough that a real owner is not locked out by
  // an attacker for long, tight enough to make guessing impractical.
  const accountLimit = checkRateLimit(`login-acct:${email}`, 30, 15 * 60 * 1000);
  if (!accountLimit.ok) return rateLimitResponse(accountLimit.retryAfterSec);

  if (!email || !password) {
    return NextResponse.json(
      { error: "invalid_request", message: "Email and password are required." },
      { status: 400 },
    );
  }

  // Cap before hashing (scrypt on a huge input blocks the event loop) and
  // always run one verify so unknown emails take the same time as wrong
  // passwords (no account enumeration by timing).
  const DUMMY_HASH =
    "00000000000000000000000000000000:" +
    "0".repeat(128);
  const found = password.length <= 72 ? getUserWithHash(email) : null;
  let passwordOk = false;
  try {
    passwordOk = await verifyPassword(
      password.slice(0, 72),
      found?.passwordHash || DUMMY_HASH,
    );
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    throw error;
  }
  if (!found || !passwordOk) {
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
