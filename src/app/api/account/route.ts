import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { deleteUser } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";

export async function DELETE(request: Request) {
  void request;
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
        message:
          "Demo workspaces can’t be deleted here. They’re cleared automatically after 24 hours.",
      },
      { status: 403 },
    );
  }

  deleteUser(user.id);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
