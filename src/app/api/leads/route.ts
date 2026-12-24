import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { countOpenLeads, createLead, listLeads } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { addDaysIso, isIsoDate, plausibleLocalToday, todayIso } from "@/lib/dates";
import { isLeadChannel } from "@/lib/leadRescue";
import { entitlementsFor } from "@/lib/plans";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  return NextResponse.json({
    leads: listLeads(user.id),
    openCount: countOpenLeads(user.id),
    maxOpenLeads: entitlementsFor(user.plan).maxOpenLeads,
  });
}

/**
 * Thêm lead cực nhanh: tên + kênh khách đã liên hệ trước là đủ; dịch
 * vụ/giá/giờ là chữ của chủ (tuỳ chọn). Server giữ luật chống trùng,
 * trần gói và opt-out — client không tự quyết được.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`leads:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const name = getStr(body, "name", 80).trim();
  const channel = getStr(body, "channel", 20).trim();
  if (!name || !isLeadChannel(channel)) {
    return NextResponse.json(
      { error: "invalid_lead", message: "Add the lead's name and where she contacted you." },
      { status: 400 },
    );
  }
  const today = plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? todayIso();
  const askedRaw = getStr(body, "askedDate", 10).trim();
  // Ngày hỏi: hôm nay mặc định; quá khứ tối đa 90 ngày (lead cũ hơn
  // thế là khách trôi, không phải lead ấm), tương lai thì từ chối.
  const askedDate = askedRaw || today;
  if (!isIsoDate(askedDate) || askedDate > today || askedDate < addDaysIso(today, -90)) {
    return NextResponse.json(
      { error: "invalid_asked_date", message: "When did she ask? Pick a day within the last 90 days." },
      { status: 400 },
    );
  }
  const result = createLead(user.id, {
    name,
    channel,
    contact: getStr(body, "contact", 120).trim(),
    service: getStr(body, "service", 80).trim(),
    priceText: getStr(body, "priceText", 30).trim(),
    openTimes: getStr(body, "openTimes", 60).trim(),
    askedDate,
    today,
  });
  if (!result.ok && result.error === "lead_opted_out") {
    return NextResponse.json(
      {
        error: "lead_opted_out",
        message: "This person already opted out — she will not be added to any reminder queue.",
      },
      { status: 409 },
    );
  }
  if (!result.ok) {
    return NextResponse.json(
      {
        error: "lead_limit_reached",
        upgradeUrl: "/app/settings#plan",
        message: `Your plan holds up to ${entitlementsFor(user.plan).maxOpenLeads} open leads. Close finished leads or upgrade in Settings → Plan & billing — existing leads stay untouched.`,
      },
      { status: 403 },
    );
  }
  return NextResponse.json(
    { lead: result.lead, duplicate: result.duplicate },
    { status: result.duplicate ? 200 : 201 },
  );
}
