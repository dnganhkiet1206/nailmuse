import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { closeLead, deleteLead, markLeadBooked, markLeadSent, reopenLead } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { plausibleLocalToday, todayIso } from "@/lib/dates";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

function leadId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Một chạm trên thẻ lead: đã gửi / đã đặt / không còn nhu cầu /
 * STOP / mở lại. Mọi luật (tối đa 3 lần, opt-out vĩnh viễn, không
 * cộng đôi tiền) nằm ở tầng dữ liệu; route chỉ xác thực + sở hữu.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`lead-edit:${user.id}`, 180, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const id = leadId((await params).id);
  if (!id) {
    return NextResponse.json({ error: "not_found", message: "Lead not found." }, { status: 404 });
  }
  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const today = plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? todayIso();
  const action = getStr(body, "action", 20);
  const result =
    action === "sent"
      ? markLeadSent(user.id, id, today)
      : action === "booked"
        ? markLeadBooked(user.id, id)
        : action === "closed"
          ? closeLead(user.id, id, "closed")
          : action === "opted-out"
            ? closeLead(user.id, id, "opted_out")
            : action === "reopen"
              ? reopenLead(user.id, id, today)
              : null;
  if (!result) {
    return NextResponse.json({ error: "invalid_action", message: "Unknown action." }, { status: 400 });
  }
  if (!result.ok) {
    const status = result.error === "not_found" ? 404 : 409;
    const message =
      result.error === "not_found"
        ? "Lead not found."
        : result.error === "lead_exhausted"
          ? "Already reminded 3 times — this lead is done. No more reminders."
          : "This lead is no longer open.";
    return NextResponse.json({ error: result.error, message }, { status });
  }
  return NextResponse.json({ lead: result.lead, recorded: result.recorded });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`lead-edit:${user.id}`, 180, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const id = leadId((await params).id);
  if (!id || !deleteLead(user.id, id)) {
    return NextResponse.json({ error: "not_found", message: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
