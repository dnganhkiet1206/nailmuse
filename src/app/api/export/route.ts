import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProfile, listContent } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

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
