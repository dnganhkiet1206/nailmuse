/**
 * Attribution trung thực cho campaign.
 *
 * Ba loại số KHÔNG BAO GIỜ trộn lẫn:
 * - system_observed: hệ thống tự quan sát được (lượt bấm link theo dõi).
 *   Bấm link KHÔNG phải đặt lịch — không bao giờ gọi là booking/doanh thu.
 * - self_reported: chủ tiệm tự ghi (khách nói mã campaign / chủ bấm +1).
 * - estimate: ước tính từ số tự ghi × giá vé trung bình chủ đặt — luôn
 *   gắn nhãn ước tính, vắng mặt khi chưa có giá vé, không phải doanh thu
 *   đã xác nhận.
 * Thuần túy, không I/O (DB/route ở db.ts + api/attribution).
 */

export type MetricSource = "system_observed" | "self_reported" | "estimate";

/**
 * Who may mint a public /r/<code> redirect: never demo guests, and —
 * when email sending is configured so verification is actually possible
 * — never unverified accounts. Minting is an open-redirect surface.
 */
export function attributionMintBlock(
  user: { isGuest: boolean; email: string; emailVerified: boolean },
  emailConfigured: boolean,
): "demo" | "email_unverified" | null {
  if (user.isGuest || /^demo(\+[a-f0-9]+)?@polisha\.app$/i.test(user.email)) return "demo";
  if (emailConfigured && !user.emailVerified) return "email_unverified";
  return null;
}

export const ATTRIBUTION_SOURCES = [
  "instagram",
  "facebook",
  "google",
  "sms",
  "email",
  "in_salon",
  "other",
] as const;
export type AttributionSource = (typeof ATTRIBUTION_SOURCES)[number];

export function isAttributionSource(value: unknown): value is AttributionSource {
  return (
    typeof value === "string" &&
    (ATTRIBUTION_SOURCES as readonly string[]).includes(value)
  );
}

/** Slug an toàn cho utm_campaign/mã: chữ thường, số, gạch ngang. */
export function campaignSlug(name: string): string {
  const slug = (name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return slug || "campaign";
}

const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/**
 * Mã campaign ngắn để khách đọc/nói tại quầy + gắn vào link theo dõi.
 * Phần ngẫu nhiên (crypto ở phía gọi qua randomBytes truyền vào) khiến mã
 * không đoán được hàng loạt; slug giúp chủ nhận ra campaign.
 */
export function campaignCode(name: string, random: Uint8Array): string {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[(random[i] ?? 0) % CODE_ALPHABET.length];
  }
  return `${campaignSlug(name).slice(0, 24)}-${suffix}`;
}

export function isCampaignCode(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{2,60}$/.test(value || "");
}

export interface TrackedLinkInput {
  source: AttributionSource;
  /** Tên campaign chủ đặt, vd "Valentine fill". */
  campaignName: string;
  code: string;
}

/**
 * Gắn UTM + mã campaign vào link đặt lịch của tiệm. Giữ nguyên tham số sẵn
 * có (trừ utm_* cũ bị thay bằng của campaign này), giữ hash. Trả null nếu
 * link đích không phải http(s) hợp lệ — không tạo link theo dõi tới
 * javascript:/data: hay host không có dấu chấm.
 */
export function buildTrackedLink(
  destination: string,
  input: TrackedLinkInput,
): string | null {
  let url: URL;
  try {
    url = new URL((destination || "").trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (!url.hostname.includes(".")) return null;
  if (!isCampaignCode(input.code)) return null;
  url.searchParams.set("utm_source", input.source);
  url.searchParams.set("utm_medium", "polisha");
  url.searchParams.set("utm_campaign", campaignSlug(input.campaignName));
  url.searchParams.set("polisha_campaign", input.code);
  return url.toString();
}

/** Đọc ngược attribution từ một URL (khi khách tới trang đặt lịch). */
export function parseAttribution(urlText: string): {
  source: string;
  medium: string;
  campaign: string;
  code: string;
} | null {
  let url: URL;
  try {
    url = new URL(urlText);
  } catch {
    return null;
  }
  const code = url.searchParams.get("polisha_campaign") || "";
  const campaign = url.searchParams.get("utm_campaign") || "";
  if (!code && !campaign) return null;
  return {
    source: (url.searchParams.get("utm_source") || "").slice(0, 40),
    medium: (url.searchParams.get("utm_medium") || "").slice(0, 40),
    campaign: campaign.slice(0, 60),
    code: isCampaignCode(code) ? code : "",
  };
}

export interface AttributionCounts {
  /** Lượt bấm link — hệ thống quan sát. KHÔNG phải đặt lịch. */
  clicks: number;
  /** Lượt đặt chủ tự ghi theo mã campaign. */
  selfReportedBookings: number;
}

export interface AttributionSummary {
  clicks: { value: number; source: "system_observed" };
  bookings: { value: number; source: "self_reported" };
  /**
   * Ước tính tiền từ lượt đặt tự ghi × vé trung bình. null khi chưa có vé
   * trung bình hoặc chưa có lượt đặt tự ghi — thà không hiện còn hơn bịa.
   */
  estimate: { cents: number; source: "estimate"; basisBookings: number } | null;
  /**
   * Tỷ lệ bấm→đặt CHỈ khi cả hai số cùng tồn tại, và vẫn phải gắn nhãn:
   * tử số tự ghi, mẫu số quan sát — hai nguồn khác nhau, chỉ tham khảo.
   */
  clickToBookingRate: number | null;
}

export function summarizeAttribution(
  counts: AttributionCounts,
  avgTicketCents: number,
): AttributionSummary {
  const clicks = Math.max(0, Math.trunc(counts.clicks) || 0);
  const bookings = Math.max(0, Math.trunc(counts.selfReportedBookings) || 0);
  const ticket = Math.max(0, Math.trunc(avgTicketCents) || 0);
  return {
    clicks: { value: clicks, source: "system_observed" },
    bookings: { value: bookings, source: "self_reported" },
    estimate:
      ticket > 0 && bookings > 0
        ? { cents: bookings * ticket, source: "estimate", basisBookings: bookings }
        : null,
    clickToBookingRate:
      clicks > 0 && bookings > 0
        ? Math.min(1, Math.round((bookings / clicks) * 1000) / 1000)
        : null,
  };
}

export interface PresentedCampaignLink {
  code: string;
  name: string;
  source: string;
  trackingUrl: string;
  trackedDestination: string;
  createdAt: string;
  summary: AttributionSummary;
}

/** Dạng hiển thị dùng chung cho API + server page (một nguồn sự thật). */
export function presentCampaignLink(
  link: {
    code: string;
    name: string;
    source: string;
    destinationUrl: string;
    createdAt: string;
    clicks: number;
    selfReportedBookings: number;
  },
  baseUrl: string,
  avgTicketCents: number,
): PresentedCampaignLink {
  return {
    code: link.code,
    name: link.name,
    source: link.source,
    trackingUrl: `${baseUrl.replace(/\/+$/, "")}/r/${link.code}`,
    trackedDestination:
      buildTrackedLink(link.destinationUrl, {
        source: isAttributionSource(link.source) ? link.source : "other",
        campaignName: link.name,
        code: link.code,
      }) ?? link.destinationUrl,
    createdAt: link.createdAt,
    summary: summarizeAttribution(
      { clicks: link.clicks, selfReportedBookings: link.selfReportedBookings },
      avgTicketCents,
    ),
  };
}
