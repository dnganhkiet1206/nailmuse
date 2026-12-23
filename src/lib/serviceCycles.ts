/**
 * Chu kỳ quay lại theo dịch vụ — trái tim của rebook đúng lúc.
 *
 * Nghiên cứu 22/12/2026 (EMS/KL tiếng Việt + nguồn EN): sơn gel 2–3 tuần,
 * acrylic fill 2–3 tuần, dip powder 3–4 tuần. Nhắc theo một chu kỳ chung
 * 21 ngày cho mọi dịch vụ là nhắc sai lúc: khách dip bị nhắn sớm (phiền),
 * khách gel bị nhắn muộn (đã đi tiệm khác). Module này suy chu kỳ từ tên
 * dịch vụ chủ tiệm đã ghi (EN + VI, có/không dấu), chủ vẫn sửa tay được.
 *
 * Giá trị mặc định lấy giữa khoảng nghiên cứu, nghiêng sớm hơn một chút
 * để tin nhắn đến TRƯỚC khi khách tự đi tìm tiệm khác:
 * gel 18d (2–3wk), acrylic 18d (2–3wk), Gel-X/builder 21d, dip 25d
 * (3–4wk), pedicure 35d, sơn thường 14d. Không nhận diện được -> null,
 * nơi gọi dùng mặc định của chủ (không bịa).
 */

export const CYCLE_DAY_OPTIONS = [14, 18, 21, 25, 28, 35, 42] as const;

export function isCycleDays(value: number): boolean {
  return (CYCLE_DAY_OPTIONS as readonly number[]).includes(value);
}

export interface ServiceCycle {
  days: number;
  /** Nhãn khoảng chu kỳ để UI giải thích, không phải số bịa. */
  rangeEn: string;
  rangeVi: string;
  key: string;
}

const RULES: { key: string; days: number; rangeEn: string; rangeVi: string; patterns: RegExp }[] = [
  // Thứ tự quan trọng: Gel-X/builder/dip trước "gel" chung.
  { key: "gel-x", days: 21, rangeEn: "Gel-X: about every 3 weeks", rangeVi: "Gel-X: khoảng 3 tuần/lần", patterns: /gel[\s-]?x|gelx|apres|soft gel extension/ },
  { key: "builder", days: 21, rangeEn: "Builder gel: about every 3 weeks", rangeVi: "Builder gel: khoảng 3 tuần/lần", patterns: /builder|biab|hard gel|cấu trúc|ket cau/ },
  { key: "dip", days: 25, rangeEn: "Dip powder: every 3–4 weeks", rangeVi: "Dip/bột nhúng: 3–4 tuần/lần", patterns: /\bdip\b|dipping|sns|bột nhúng|bot nhung|nhúng bột|nhung bot/ },
  { key: "acrylic", days: 18, rangeEn: "Acrylic fill: every 2–3 weeks", rangeVi: "Đắp bột/acrylic fill: 2–3 tuần/lần", patterns: /acrylic|đắp bột|dap bot|fill|full set|bột|bot/ },
  { key: "pedicure", days: 35, rangeEn: "Pedicure: about every 5 weeks", rangeVi: "Pedicure/chân nước: khoảng 5 tuần/lần", patterns: /pedicure|pedi\b|chân nước|chan nuoc|ngâm chân|ngam chan/ },
  { key: "gel", days: 18, rangeEn: "Gel polish: every 2–3 weeks", rangeVi: "Sơn gel: 2–3 tuần/lần", patterns: /gel|sơn gel|son gel/ },
  { key: "regular", days: 14, rangeEn: "Regular polish: about every 2 weeks", rangeVi: "Sơn thường: khoảng 2 tuần/lần", patterns: /regular polish|polish change|sơn thường|son thuong|manicure|mani\b|tay nước|tay nuoc/ },
];

/** Bỏ dấu để khớp cả "đắp bột" lẫn "dap bot" chủ tiệm gõ vội. */
function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export function inferServiceCycle(service: string): ServiceCycle | null {
  const raw = (service ?? "").trim().toLowerCase();
  if (!raw) return null;
  const folded = fold(raw);
  for (const rule of RULES) {
    if (rule.patterns.test(raw) || rule.patterns.test(folded)) {
      return { days: rule.days, rangeEn: rule.rangeEn, rangeVi: rule.rangeVi, key: rule.key };
    }
  }
  return null;
}

/** Chu kỳ dùng thật: dịch vụ nhận diện được thắng, còn lại mặc định chủ chọn. */
export function cycleForService(service: string, fallbackDays: number): number {
  const inferred = inferServiceCycle(service);
  if (inferred) return inferred.days;
  return isCycleDays(fallbackDays) ? fallbackDays : 21;
}
