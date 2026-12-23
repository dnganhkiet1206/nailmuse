import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  deleteSession,
  getUserBySession,
  saveSession,
} from "./db";
import type { User } from "./types";

export const SESSION_COOKIE = "nm_session";
const SESSION_DAYS = 30;

// Async scrypt behind a small semaphore: the sync version blocked the
// single event loop, so a burst of login attempts froze the whole app.
let scryptActive = 0;
const scryptQueue: Array<() => void> = [];
const SCRYPT_MAX = 4;
// A distributed login flood must fail fast instead of turning the wait
// queue itself into unbounded memory/CPU debt for the single process.
const SCRYPT_QUEUE_MAX = 64;

export class AuthBusyError extends Error {
  constructor() {
    super("auth_busy");
    this.name = "AuthBusyError";
  }
}

function scryptAsync(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const run = () => {
      scryptActive += 1;
      scrypt(password, salt, 64, (err, derived) => {
        scryptActive -= 1;
        const next = scryptQueue.shift();
        if (next) next();
        if (err) reject(err);
        else resolve(derived);
      });
    };
    if (scryptActive < SCRYPT_MAX) run();
    else if (scryptQueue.length >= SCRYPT_QUEUE_MAX) reject(new AuthBusyError());
    else scryptQueue.push(run);
  });
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length > 72) throw new Error("password_too_long");
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt)).toString("hex");
  return `${salt}:${hash}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  if (password.length > 72) return false;
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const expected = Buffer.from(key, "hex");
  const derived = await scryptAsync(password, salt);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionForUser(
  userId: number,
  days: number = SESSION_DAYS,
): {
  token: string;
  expiresAt: Date;
} {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  saveSession(hashToken(token), userId, expiresAt.toISOString());
  return { token, expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  token: string,
  expiresAt: Date,
): void {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getUserBySession(hashToken(token));
}

export async function endCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) deleteSession(hashToken(token));
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
