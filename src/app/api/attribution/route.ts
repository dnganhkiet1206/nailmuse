import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
  buildTrackedLink,
  campaignCode,
  attributionMintBlock,
  isAttributionSource,
  presentCampaignLink,
} from "@/lib/attribution";
import { getCurrentUser } from "@/lib/auth";
import {
  createCampaignLink,
  deleteCampaignLink,
  getAvgTicketCents,
  getProfile,
  listCampaignLinks,
  recordSelfReportedBooking,
} from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { planHasFeature, planRequiredBody } from "@/lib/plans";
import { siteUrl } from "@/lib/site";
import { isEmailConfigured } from "@/lib/email";

/**
 * Attribution trung thực: link theo dõi /r/<code> → booking link của tiệm
 * kèm UTM + mã campaign. Lượt bấm = hệ thống quan sát; lượt đặt = chủ tự
 * ghi; tiền = ước tính có nhãn. Đích luôn là booking link chủ đã lưu —
 * không nhận URL đích tùy ý (chống open-redirect/phishing qua domain app).
 */

function payload(userId: number) {
  const avgTicketCents = getAvgTicketCents(userId);
  return {
    links: listCampaignLinks(userId).map((l) =>
      presentCampaignLink(l, siteUrl(), avgTicketCents),
    ),
    avgTicketCents,
    hasBookingLink: Boolean(getProfile(userId).bookingLink.trim()),
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(payload(user.id));
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // Minting a public /r/<code> redirect is an open-redirect/phishing
  // surface: demo guests never mint one, and (when email sending is
  // configured, mirroring AI/join rules) neither do unverified accounts.
  const mintBlock = attributionMintBlock(user, isEmailConfigured());
  if (mintBlock) {
    return NextResponse.json(
      { error: mintBlock, message: mintBlock === "demo" ? "Create your account before creating tracking links." : "Verify your email before creating tracking links." },
      { status: 403 },
    );
  }
  const limited = checkRateLimit(`attribution:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const action = getStr(body, "action", 30);
  if (action === "log_booking") {
    const code = getStr(body, "code", 80);
    if (!recordSelfReportedBooking(user.id, code)) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(payload(user.id));
  }
  if (action === "delete") {
    const code = getStr(body, "code", 80);
    if (!deleteCampaignLink(user.id, code)) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(payload(user.id));
  }

  if (!planHasFeature(user.plan, "tracking_links")) {
    return NextResponse.json(planRequiredBody("tracking_links"), { status: 403 });
  }
  // Tạo link mới: 1 chạm với tên + kênh; đích = booking link đã lưu.
  const name = getStr(body, "name", 80) || "Campaign";
  const sourceRaw = getStr(body, "source", 30);
  const source = isAttributionSource(sourceRaw) ? sourceRaw : "other";
  const destination = getProfile(user.id).bookingLink.trim();
  if (!destination) {
    return NextResponse.json(
      { error: "no_booking_link", message: "Add your booking link in Settings first." },
      { status: 400 },
    );
  }
  if (listCampaignLinks(user.id, 50).length >= 50) {
    return NextResponse.json({ error: "too_many_links" }, { status: 400 });
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = campaignCode(name, randomBytes(6));
    if (!buildTrackedLink(destination, { source, campaignName: name, code })) {
      return NextResponse.json(
        { error: "invalid_booking_link", message: "Booking link must start with http:// or https://" },
        { status: 400 },
      );
    }
    try {
      createCampaignLink(user.id, { code, name, source, destinationUrl: destination });
      return NextResponse.json(payload(user.id), { status: 201 });
    } catch {
      // Trùng mã (hiếm): thử mã ngẫu nhiên khác.
    }
  }
  return NextResponse.json({ error: "code_conflict" }, { status: 409 });
}
