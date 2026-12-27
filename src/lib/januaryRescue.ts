import { computeMargin } from "./marginGuard.ts";
import {
  dueDaysFor,
  followUpSentThisCycle,
  hasChannelConsent,
  isRecentlyContacted,
  type RebookChannel,
  type SegmentClient,
} from "./rebook-segments.ts";

/**
 * January Rescue — biến free tools tháng 1 thành activation trong app.
 *
 * Nghiên cứu 22/12/2026: doanh số salon tháng 1 thấp hơn tháng 12
 * ~11,9% (KIM/PBA qua Ruta) và tiền mất là LƯỢT KHÁCH KHÔNG XẢY RA,
 * không phải khách đòi giảm giá. Thắng bằng: (1) pre-book khách lễ
 * ngay tại ghế trước khi họ rời tiệm, (2) nhắn khách đến kỳ/quá kỳ
 * theo chu kỳ dịch vụ với 2 giờ trống THẬT, (3) perk nhỏ chi phí thấp
 * thay blanket discount (chủ chịu toàn bộ phần giảm — marginGuard),
 * (4) consent-first + STOP, không cọc/gói trả trước/gift card.
 *
 * Bốn nhóm hành động (một khách đúng một nhóm, ưu tiên lapsed trước):
 * - prebook: vừa đến trong 14 ngày, chưa đến kỳ -> chốt lịch kế tiếp
 *   tại ghế (không cần nhắn marketing).
 * - due: đến kỳ trong 3 ngày tới hoặc trễ <=7 ngày.
 * - overdue: trễ 8–38 ngày và chưa tới mốc 60 ngày vắng.
 * - lapsed: vắng 60–90 ngày (cửa sổ kéo lại còn ấm; >90 để win-back
 *   dài hạn, không dồn vào đợt cứu tháng 1).
 * Nhóm nhắn tin luôn AND consent kênh đã chọn + chưa nhắc 7 ngày qua.
 */

export type RescueBucket = "prebook" | "due" | "overdue" | "lapsed";
export const RESCUE_BUCKETS: RescueBucket[] = ["prebook", "due", "overdue", "lapsed"];

export function isRescueBucket(value: string): value is RescueBucket {
  return (RESCUE_BUCKETS as string[]).includes(value);
}

const DAY_MS = 86400000;

export function daysSinceVisit(client: SegmentClient, now: Date): number {
  const visit = Date.parse(`${client.lastVisit}T12:00:00`);
  if (!Number.isFinite(visit)) return NaN;
  return Math.round((now.getTime() - visit) / DAY_MS);
}

/** Nhóm thời điểm thuần túy (chưa xét consent). null = chưa cần hành động. */
export function rescueBucketFor(client: SegmentClient, now: Date): RescueBucket | null {
  const since = daysSinceVisit(client, now);
  const dueDays = dueDaysFor(client, now);
  if (!Number.isFinite(since) || !Number.isFinite(dueDays) || since < 0) return null;
  if (since >= 60 && since <= 90) return "lapsed";
  if (since > 90) return null;
  if (dueDays <= 3 && dueDays >= -7) return "due";
  if (dueDays < -7 && dueDays >= -38) return "overdue";
  if (since <= 14 && dueDays >= 4) return "prebook";
  return null;
}

/** Được nhắn marketing không: consent kênh + chưa nhắc 7 ngày. */
export function rescueTextable(
  client: SegmentClient,
  channel: RebookChannel,
  now: Date,
): boolean {
  return (
    hasChannelConsent(client, channel) &&
    !isRecentlyContacted(client, now) &&
    !followUpSentThisCycle(client)
  );
}

export interface RescueSummary {
  /** Tổng khách trong nhóm theo thời điểm. */
  total: Record<RescueBucket, number>;
  /** Khách nhắn được ngay (consent + chưa nhắc gần đây). Prebook: chốt tại ghế nên = total. */
  actionable: Record<RescueBucket, number>;
  /** Ước tính NẾU khách actionable đặt lịch, chỉ khi chủ đã nhập giá vé TB. */
  valueIfBookCents: Record<RescueBucket, number>;
  hasTicket: boolean;
}

export function rescueSummary(
  clients: SegmentClient[],
  channel: RebookChannel,
  now: Date = new Date(),
  avgTicketCents = 0,
): RescueSummary {
  const total: Record<RescueBucket, number> = { prebook: 0, due: 0, overdue: 0, lapsed: 0 };
  const actionable: Record<RescueBucket, number> = { prebook: 0, due: 0, overdue: 0, lapsed: 0 };
  for (const client of clients) {
    const bucket = rescueBucketFor(client, now);
    if (!bucket) continue;
    total[bucket] += 1;
    if (bucket === "prebook" || rescueTextable(client, channel, now)) {
      actionable[bucket] += 1;
    }
  }
  const hasTicket = Number.isFinite(avgTicketCents) && avgTicketCents > 0;
  const valueIfBookCents = { ...actionable };
  for (const bucket of RESCUE_BUCKETS) {
    valueIfBookCents[bucket] = hasTicket ? actionable[bucket] * avgTicketCents : 0;
  }
  return { total, actionable, valueIfBookCents, hasTicket };
}

export function rescueClients<T extends SegmentClient>(
  clients: T[],
  bucket: RescueBucket,
  channel: RebookChannel,
  now: Date = new Date(),
): T[] {
  return clients.filter(
    (client) =>
      rescueBucketFor(client, now) === bucket &&
      (bucket === "prebook" || rescueTextable(client, channel, now)),
  );
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export interface RescueTextInput {
  bucket: RescueBucket;
  salon: string;
  clientName: string;
  service?: string;
  /** Hai giờ trống thật chủ tự nhập, vd "Thu 2pm" / "Fri 11am". */
  timeA?: string;
  timeB?: string;
  /** Perk chủ tự ghi (ưu tiên perk chi phí thấp). Rỗng = không nhắc quà. */
  perk?: string;
  bookingLink?: string;
  channel?: RebookChannel;
  /** Loyalty reason-to-return line (real balance only, see loyalty.ts). */
  loyaltyLine?: string;
}

/**
 * Tin nhắn cứu lịch cho một khách: tên riêng, 2 giờ thật, perk chủ ghi,
 * STOP. Không bịa giảm giá/giờ/khan hiếm, không cọc/trả trước/gift card,
 * không guilt. Prebook là câu chốt tại ghế (vẫn copy gửi được nếu đã consent).
 */
export function buildRescueText(input: RescueTextInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const service = clean(input.service ?? "", 60);
  const perk = clean(input.perk ?? "", 80);
  const times = [clean(input.timeA ?? "", 40), clean(input.timeB ?? "", 40)].filter(Boolean);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const svc = service ? `your ${service}` : "your next set";
  const when = times.length
    ? ` I have ${times.join(" or ")} open — want me to hold one for you?`
    : " Reply with a day that works and I'll find you a quiet time.";
  const gift = perk ? ` ${perk.charAt(0).toUpperCase()}${perk.slice(1)} is on us when you come in.` : "";
  const book = link ? ` Book here: ${link}` : "";
  const loyalty = clean(input.loyaltyLine ?? "", 200);
  const points = loyalty ? ` ${loyalty}` : "";

  const body: Record<RescueBucket, string> = {
    prebook: `${hi} ${salon} here 💅 Thanks for coming in! Before your calendar fills up, shall we hold your next ${svc} appointment now so your favorite time is saved?${points}${when}${book}`,
    due: `${hi} ${salon} here 💅 ${svc.charAt(0).toUpperCase()}${svc.slice(1)} is due for a refresh around now.${gift}${points}${when}${book}`,
    overdue: `${hi} It's ${salon} — we've been thinking of you. No rush at all, but when you're ready for a fresh set, we'd love to see you.${gift}${points}${when}${book}`,
    lapsed: `${hi} ${salon} here 💅 It's been a little while — hope you're doing well! If a quiet, unhurried appointment sounds good, we'd love to welcome you back.${gift}${points}${when}${book}`,
  };
  return input.channel === "email"
    ? `${body[input.bucket]}\n\nReply to this email to unsubscribe.`
    : `${body[input.bucket]} Reply STOP to opt out.`;
}

/**
 * Hàng rào perk: nếu "perk" chủ ghi thực chất là giảm %/$ thì cảnh báo
 * bằng số thật của marginGuard (chủ chịu toàn bộ, thợ ăn giá gốc).
 * Trả null khi là perk giá trị thêm (đường thắng) hoặc không ghi gì.
 */
export function perkMarginWarning(
  perk: string,
  ticket: number,
  techPercent: number,
): { discountPercent: number; ownerKeeps: number; ownerKeepsPercent: number; level: string } | null {
  const text = clean(perk, 80);
  const pct = text.match(/(\d{1,2})\s*(?:%|percent)\s*(?:off|discount|giảm)?/i)
    ?? text.match(/(?:save|discount|giảm(?:\s+giá)?)\s*(\d{1,2})\s*(?:%|percent)/i);
  const dollars = text.match(/\$\s*(\d{1,3})\s*(?:off|discount)\b/i)
    ?? text.match(/(?:save|discount|giảm)\s*\$\s*(\d{1,3})/i);
  let discountPercent = 0;
  if (pct) discountPercent = Number(pct[1]);
  else if (dollars && ticket > 0) discountPercent = Math.round((Number(dollars[1]) / ticket) * 100);
  else return null;
  if (!discountPercent || discountPercent <= 0) return null;
  const math = computeMargin({ ticket, discountPercent, techPercent });
  return {
    discountPercent,
    ownerKeeps: math.ownerKeeps,
    ownerKeepsPercent: math.ownerKeepsPercent,
    level: math.level,
  };
}
