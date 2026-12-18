import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import {
  consumePasswordReset,
  deleteUserSessions,
  updatePassword,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { passwordPolicyError } from "@/lib/password";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = checkRateLimit(`reset:${ip}`, 10, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }
  const token = getStr(body, "token", 200);
  const password = typeof body.password === "string" ? body.password : "";
  const passwordError = passwordPolicyError(password, "New password");
  if (!token || passwordError) {
    return NextResponse.json(
      {
        error: "invalid_request",
        message: passwordError || "This reset link is invalid or has expired.",
      },
      { status: 400 },
    );
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const userId = consumePasswordReset(tokenHash);
  if (!userId) {
    return NextResponse.json(
      {
        error: "invalid_token",
        message: "This reset link is invalid, expired, or already used.",
      },
      { status: 400 },
    );
  }

  updatePassword(userId, await hashPassword(password));
  // A reset should sign out every existing session.
  deleteUserSessions(userId);
  return NextResponse.json({
    ok: true,
    message: "Password updated. Log in with your new password.",
  });
}
