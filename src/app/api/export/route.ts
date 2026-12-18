import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, listContent } from "@/lib/db";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const limited = checkRateLimit(`export:${user.id}`, 10, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const payload = {
    exportedAt: new Date().toISOString(),
    account: { email: user.email, plan: user.plan },
    profile: getProfile(user.id),
    content: listContent(user.id),
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="nailmuse-export.json"',
    },
  });
}
