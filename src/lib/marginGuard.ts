/**
 * Hàng rào biên lợi nhuận cho giảm giá tiệm nail (kinh tế chia thợ/chủ).
 *
 * SỰ THẬT VẬN HÀNH (Kiệt chốt 22/12/2026): khi giảm giá, CHỦ chịu toàn bộ
 * phần giảm; thợ vẫn nhận theo tổng service GỐC, không giảm theo khuyến mãi.
 *   chủ giữ = giá gốc × (1 − %giảm) − giá gốc × tỷ lệ thợ
 *           = giá gốc × (tỷ lệ chủ − %giảm)
 * Ví dụ vé $50 giảm 20% (khách trả $40): chia 5/5 thợ $25 chủ còn $15;
 * 6/4 thợ $30 chủ còn $10; 62/38 thợ $31 chủ còn $9 — tất cả CHƯA trừ
 * supplies, phí thẻ, rent và chi phí cố định (module này không bịa chi phí).
 * Giảm bằng đúng tỷ lệ chủ thì chủ về 0; giảm hơn thì chủ âm (lỗ tiền mặt
 * trước cả chi phí).
 *
 * Ngưỡng: phần chủ giữ tính trên giá gốc. Mặc định sàn an toàn 30% — chặt
 * hơn mức 20% tối thiểu tuyệt đối, vì phần giữ này còn phải gánh rent,
 * supplies, phí thẻ (~% trên số thu) và front desk; giữ dưới 30% giá gốc
 * trước mọi chi phí là mỏng. Chủ chỉnh được sàn (20/25/30/35). Vàng khi
 * phần giữ trong [sàn, sàn+5), đỏ khi dưới sàn. Gợi ý giảm không bao giờ
 * vượt mức giữ được sàn, và trần gợi ý là 10% — ưu tiên perk chi phí thấp
 * (accent nail, paraffin, massage tay, tháo gel kèm set mới) thay giảm %.
 *
 * Thuần túy, không I/O — dùng cho UI JoinOfferPanel + tests.
 */

export type SplitId = "50/50" | "60/40" | "62/38";

export interface SplitOption {
  id: SplitId;
  /** % thợ nhận trên giá gốc. */
  techPercent: number;
  /** % chủ giữ khi không giảm. */
  ownerPercent: number;
}

export const SPLIT_OPTIONS: SplitOption[] = [
  { id: "50/50", techPercent: 50, ownerPercent: 50 },
  { id: "60/40", techPercent: 60, ownerPercent: 40 },
  { id: "62/38", techPercent: 62, ownerPercent: 38 },
];

/** Sàn phần chủ giữ mặc định (% giá gốc) và các mức chủ tự chỉnh được. */
export const DEFAULT_OWNER_FLOOR_PERCENT = 30;
export const OWNER_FLOOR_OPTIONS = [20, 25, 30, 35] as const;

/** Trần gợi ý giảm: không bao giờ gợi ý giảm sâu hơn mức này. */
export const MAX_RECOMMENDED_DISCOUNT_PERCENT = 10;

export type MarginLevel = "ok" | "caution" | "danger";

export interface MarginMath {
  ticket: number;
  discountPercent: number;
  techPercent: number;
  ownerPercent: number;
  /** Khách trả sau giảm. */
  clientPays: number;
  /** Thợ nhận: tỷ lệ thợ × giá GỐC (không bị giảm). */
  techGets: number;
  /** Chủ giữ trước rent/supplies/phí thẻ: giá × (tỷ lệ chủ − %giảm). */
  ownerKeeps: number;
  /** Phần chủ giữ tính trên giá gốc, % (= tỷ lệ chủ − %giảm). */
  ownerKeepsPercent: number;
  /** Chủ giữ nếu không giảm (tỷ lệ chủ × giá gốc). */
  ownerKeepsNoDiscount: number;
  /** Tiền chủ mất so với không giảm = toàn bộ số tiền giảm. */
  ownerLossVsNoDiscount: number;
  level: MarginLevel;
  /** Giảm tối đa (%) vẫn giữ được sàn phần chủ (có thể âm nếu sàn > tỷ lệ chủ). */
  maxDiscountForFloor: number;
  /**
   * Mức giảm gợi ý: bước 5%, không vượt sàn, trần 10%.
   * 0 nghĩa là không mức giảm % nào an toàn — dùng perk thay thế.
   */
  recommendedDiscountPercent: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function marginLevel(
  ownerKeepsPercent: number,
  floorPercent: number = DEFAULT_OWNER_FLOOR_PERCENT,
): MarginLevel {
  if (ownerKeepsPercent < floorPercent) return "danger";
  if (ownerKeepsPercent < floorPercent + 5) return "caution";
  return "ok";
}

/** Giảm tối đa vẫn giữ phần chủ >= sàn: tỷ lệ chủ − sàn. */
export function maxDiscountForFloor(
  ownerPercent: number,
  floorPercent: number = DEFAULT_OWNER_FLOOR_PERCENT,
): number {
  return ownerPercent - floorPercent;
}

export function recommendedDiscount(
  ownerPercent: number,
  floorPercent: number = DEFAULT_OWNER_FLOOR_PERCENT,
): number {
  const maxSafe = Math.min(
    MAX_RECOMMENDED_DISCOUNT_PERCENT,
    maxDiscountForFloor(ownerPercent, floorPercent),
  );
  // Bước 5% khớp các mức chọn trong UI; dưới 5 thì perk, không giảm %.
  return maxSafe >= 5 ? Math.floor(maxSafe / 5) * 5 : 0;
}

export function computeMargin(input: {
  ticket: number;
  discountPercent: number;
  techPercent: number;
  floorPercent?: number;
}): MarginMath {
  const ticket = Number.isFinite(input.ticket) ? Math.max(0, input.ticket) : 0;
  const discountPercent = Number.isFinite(input.discountPercent)
    ? Math.min(100, Math.max(0, input.discountPercent))
    : 0;
  const techPercent = Number.isFinite(input.techPercent)
    ? Math.min(100, Math.max(0, input.techPercent))
    : 60;
  const ownerPercent = 100 - techPercent;
  const floor = input.floorPercent ?? DEFAULT_OWNER_FLOOR_PERCENT;

  const clientPays = ticket * (1 - discountPercent / 100);
  const techGets = ticket * (techPercent / 100);
  const ownerKeeps = clientPays - techGets;
  const ownerKeepsPercent = ownerPercent - discountPercent;
  const ownerKeepsNoDiscount = ticket * (ownerPercent / 100);

  return {
    ticket: round2(ticket),
    discountPercent,
    techPercent,
    ownerPercent,
    clientPays: round2(clientPays),
    techGets: round2(techGets),
    ownerKeeps: round2(ownerKeeps),
    ownerKeepsPercent: round2(ownerKeepsPercent),
    ownerKeepsNoDiscount: round2(ownerKeepsNoDiscount),
    ownerLossVsNoDiscount: round2(ownerKeepsNoDiscount - ownerKeeps),
    level: marginLevel(ownerKeepsPercent, floor),
    maxDiscountForFloor: maxDiscountForFloor(ownerPercent, floor),
    recommendedDiscountPercent: recommendedDiscount(ownerPercent, floor),
  };
}

/** Perk chi phí thấp thay giảm %: khách thấy giá trị, chủ không mất % vé. */
export const LOW_COST_PERKS = [
  { id: "accent", en: "Free accent nail with your first set", vi: "Tặng accent nail kèm set đầu tiên" },
  { id: "paraffin", en: "Free paraffin dip with your first pedicure", vi: "Tặng paraffin kèm pedicure đầu tiên" },
  { id: "massage", en: "Free 5-minute hand massage with your first visit", vi: "Tặng massage tay 5 phút lần đầu ghé" },
  { id: "soakoff", en: "Free gel soak-off with a new set", vi: "Miễn phí tháo gel khi làm set mới" },
] as const;
