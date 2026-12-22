import { NextResponse } from "next/server";
import { buildTrackedLink, isAttributionSource, isCampaignCode } from "@/lib/attribution";
import { getCampaignLinkByCode, recordCampaignClick } from "@/lib/db";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Link theo dõi campaign: đếm 1 lượt bấm (hệ thống quan sát — không lưu
 * IP/UA, không phải đặt lịch) rồi chuyển tới booking link của tiệm kèm
 * UTM + mã campaign. Mã sai = 404 trung tính. Đích lấy từ DB của chủ tiệm,
 * không bao giờ từ query string (chống open redirect).
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  if (!isCampaignCode(code)) {
    return new NextResponse("Not found", { status: 404 });
  }
  // Chống bơm lượt bấm: trần theo IP + mã; vượt trần vẫn chuyển hướng
  // (khách thật không bị chặn) nhưng không đếm thêm.
  const limited = checkRateLimit(`track:${clientIp(req)}:${code}`, 30, 60 * 1000);
  const link = getCampaignLinkByCode(code);
  if (!link) return new NextResponse("Not found", { status: 404 });
  const destination = buildTrackedLink(link.destinationUrl, {
    source: isAttributionSource(link.source) ? link.source : "other",
    campaignName: link.name,
    code: link.code,
  });
  if (!destination) return new NextResponse("Not found", { status: 404 });
  if (limited.ok) {
    try {
      recordCampaignClick(code);
    } catch {
      // Đếm lỗi không được chặn khách tới trang đặt lịch.
    }
  }
  return NextResponse.redirect(destination, {
    status: 302,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
