import { NextResponse } from "next/server";
import {
  AuthBusyError,
  attachSessionCookie,
  createSessionForUser,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { deleteUserSessions, getUserWithHash, updatePassword } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import { readJsonObject } from "@/lib/http";
import { passwordPolicyError } from "@/lib/password";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  if (user.isGuest || isDemoEmail(user.email)) {
    return NextResponse.json(
      {
        error: "demo_account",
        message: "Password changes are turned off in the demo workspace.",
      },
      { status: 403 },
    );
  }

  const limited = checkRateLimit(`password:${user.id}`, 10, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) {
    return NextResponse.json(
      { error: "invalid_request", message: "Enter your current password." },
      { status: 400 },
    );
  }
  const passwordError = passwordPolicyError(newPassword, "New password");
  if (passwordError) {
    return NextResponse.json(
      { error: "weak_password", message: passwordError },
      { status: 400 },
    );
  }

  const found = getUserWithHash(user.email);
  let currentOk = false;
  let sameAsCurrent = false;
  let newHash = "";
  try {
    currentOk = Boolean(found) && (await verifyPassword(currentPassword, found!.passwordHash));
    if (currentOk) {
      sameAsCurrent = await verifyPassword(newPassword, found!.passwordHash);
      if (!sameAsCurrent) newHash = await hashPassword(newPassword);
    }
  } catch (error) {
    if (error instanceof AuthBusyError) return rateLimitResponse(30);
    throw error;
  }
  if (!found || !currentOk) {
    return NextResponse.json(
      { error: "invalid_credentials", message: "Current password is incorrect." },
      { status: 401 },
    );
  }
  if (sameAsCurrent) {
    return NextResponse.json(
      {
        error: "same_password",
        message: "New password must be different from your current password.",
      },
      { status: 400 },
    );
  }

  updatePassword(user.id, newHash);
  // Revoke every existing session (a stolen cookie must die with the old
  // password) and issue a fresh one for this device.
  deleteUserSessions(user.id);
  const session = createSessionForUser(user.id);
  const res = NextResponse.json({ ok: true });
  attachSessionCookie(res, session.token, session.expiresAt);
  return res;
}
