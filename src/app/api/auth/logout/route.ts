import { NextResponse } from "next/server";
import { clearSessionCookie, endCurrentSession } from "@/lib/auth";

export async function POST() {
  await endCurrentSession();
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
