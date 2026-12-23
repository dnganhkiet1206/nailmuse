import QRCode from "qrcode";
import { consentCounts, getOrCreateJoinOffer } from "./db.ts";
import { siteUrl } from "./site.ts";

/**
 * Payload của panel mời khách đăng ký (/join/[slug]) — dùng chung cho
 * API route và server-render trang rebook. Server-render ngay từ đầu
 * để panel không chèn vào giữa trang sau fetch (CLS rebook desktop
 * 0,055: thẻ "Add / import clients" bị đẩy xuống khi panel xuất hiện).
 */
export interface JoinOfferPayload {
  slug: string;
  discountPercent: number;
  enabled: boolean;
  url: string;
  qrDataUrl: string;
  counts: { confirmed: number; pending: number };
}

export async function joinOfferPayload(userId: number): Promise<JoinOfferPayload> {
  const offer = getOrCreateJoinOffer(userId);
  const url = `${siteUrl()}/join/${offer.slug}`;
  const qrDataUrl = await QRCode.toDataURL(url, { width: 320, margin: 2 });
  return {
    slug: offer.slug,
    discountPercent: offer.discountPercent,
    enabled: offer.enabled,
    url,
    qrDataUrl,
    counts: consentCounts(userId),
  };
}
