/**
 * Brand memory: hồ sơ thương hiệu tiệm nhập MỘT lần (dịch vụ, bảng giá thật,
 * tone, offer thật, giờ mở cửa) rồi mọi lượt AI dùng lại. Nguyên tắc cứng:
 * AI chỉ được nói giá/dịch vụ/giờ/offer có trong hồ sơ này — contentGuard
 * nhận các trường này qua factsFromProfile nên giá/giờ bịa bị chặn máy,
 * không chỉ dặn prompt. Thuần túy, không I/O.
 */

export interface BrandProfileLike {
  salonName: string;
  city: string;
  services: string;
  specialties: string;
  tone: string;
  bookingLink: string;
  reviewLink?: string;
  audience: string;
  offer: string;
  /** Bảng giá thật, mỗi dòng "Tên dịch vụ $45" (chủ tiệm tự nhập). */
  priceList?: string;
  /** Giờ mở cửa thật, vd "Mon–Sat 9am–7pm, Sun closed". */
  hours?: string;
}

export interface PriceEntry {
  service: string;
  /** Giá nguyên văn chủ nhập, vd "$45" / "$45+" / "from $45". */
  priceText: string;
  amount: number;
}

const PRICE_RE = /\$\s?(\d+(?:\.\d{1,2})?)\+?/;

/** Parse bảng giá từng dòng; dòng không có $ bị bỏ (không đoán giá). */
export function parsePriceList(priceList: string): PriceEntry[] {
  const entries: PriceEntry[] = [];
  for (const rawLine of (priceList || "").split(/\r?\n/)) {
    const line = rawLine.trim().replace(/^[-•*]\s*/, "");
    if (!line) continue;
    const m = line.match(PRICE_RE);
    if (!m) continue;
    const service = line
      .replace(PRICE_RE, "")
      .replace(/[:\-–—]\s*$/, "")
      .replace(/\bfrom\s*$/i, "")
      .trim()
      .slice(0, 80);
    if (!service) continue;
    entries.push({
      service,
      priceText: m[0].replace(/\s/g, ""),
      amount: Number(m[1]),
    });
    if (entries.length >= 40) break;
  }
  return entries;
}

/** Chuẩn hoá bảng giá khi lưu: cắt dòng thừa, giữ nguyên văn chủ nhập. */
export function normalizePriceList(priceList: string): string {
  return (priceList || "")
    .split(/\r?\n/)
    .map((l) => l.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 40)
    .join("\n")
    .slice(0, 3000);
}

export function normalizeHours(hours: string): string {
  return (hours || "").replace(/\s+/g, " ").trim().slice(0, 300);
}

export type BrandField =
  | "salonName"
  | "services"
  | "priceList"
  | "tone"
  | "offer"
  | "hours"
  | "bookingLink";

export interface BrandCompleteness {
  /** 0–100, chỉ để nhắc chủ bổ sung — không chặn tính năng nào. */
  score: number;
  present: BrandField[];
  missing: BrandField[];
}

/**
 * Độ đầy đủ brand memory. Offer trống KHÔNG bị trừ nặng: nhiều tiệm không
 * chạy offer, và AI tuyệt đối không được tự chế offer thay thế.
 */
export function brandCompleteness(profile: BrandProfileLike): BrandCompleteness {
  const checks: Array<[BrandField, boolean, number]> = [
    ["salonName", Boolean(profile.salonName.trim()), 15],
    ["services", Boolean(profile.services.trim()), 20],
    ["priceList", parsePriceList(profile.priceList || "").length > 0, 20],
    ["tone", Boolean(profile.tone.trim()), 10],
    ["offer", Boolean(profile.offer.trim()), 10],
    ["hours", Boolean((profile.hours || "").trim()), 15],
    ["bookingLink", Boolean(profile.bookingLink.trim()), 10],
  ];
  const present = checks.filter(([, ok]) => ok).map(([f]) => f);
  const missing = checks.filter(([, ok]) => !ok).map(([f]) => f);
  const score = checks.reduce((sum, [, ok, w]) => sum + (ok ? w : 0), 0);
  return { score, present, missing };
}

/**
 * Khối dữ kiện thương hiệu cho prompt AI (JSON-encoded ở phía ai.ts như mọi
 * dữ kiện chủ nhập — vẫn là untrusted data, không phải chỉ dẫn). Trường
 * trống ghi rõ "(not provided)" để model biết mà KHÔNG bịa thay.
 */
export function brandMemoryForPrompt(
  profile: BrandProfileLike,
): Record<string, string> {
  const prices = parsePriceList(profile.priceList || "");
  return {
    salon_name: profile.salonName || "(not provided)",
    city: profile.city || "(not provided)",
    services: profile.services || "(not provided)",
    price_list_exact:
      prices.length > 0
        ? prices.map((p) => `${p.service}: ${p.priceText}`).join("; ")
        : "(not provided — never state any price)",
    specialties: profile.specialties || "(not provided)",
    opening_hours: (profile.hours || "").trim() || "(not provided — never state hours)",
    current_offer:
      profile.offer.trim() || "(none — never invent a discount or offer)",
    booking_link: profile.bookingLink || "(not provided)",
    target_clients: profile.audience || "(not provided)",
  };
}

/** Câu luật cứng gắn vào prompt: chỉ dùng dữ kiện brand memory. */
export const BRAND_MEMORY_RULE =
  "BRAND MEMORY RULE: the salon profile above is the owner's saved brand memory and the ONLY source of truth for services, prices, opening hours and offers. State a price only if it appears verbatim in price_list_exact for that exact service; state hours only from opening_hours; mention an offer only if current_offer is provided, keeping its exact terms. If a field says (not provided) or (none), write around it — never invent a price, service, hour, discount or offer to fill the gap. MARGIN RULE: nail salons split revenue with techs (often 50/50, 60/40 or 62/38 tech/owner) and the OWNER absorbs the entire discount while techs are paid on the full price — so never propose a percentage discount the owner did not enter, never suggest more than 10% off, and prefer a low-cost perk (free accent nail, paraffin dip, hand massage, gel soak-off with a new set) over % off. Only use the exact offer the owner entered.";
