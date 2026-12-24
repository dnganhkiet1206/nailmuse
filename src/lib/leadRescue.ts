import { addDaysIso, isIsoDate } from "./dates.ts";

/**
 * Lead Rescue — khách đã hỏi giá/DM/gọi rồi im lặng.
 *
 * Nghiên cứu 23–24/12/2026 (xem priceInquiryTexts): khách hỏi giá là
 * lead ấm nhất của tiệm, mất vì trả lời chậm hoặc không ai nhắc lại.
 * Free tool soạn được tin nhưng không nhớ ai đang chờ; pipeline này
 * nhớ hộ: chủ thêm lead trong vài giây (tên + kênh khách đã liên hệ
 * trước + dịch vụ/giá/giờ bằng chữ của chủ), mỗi sáng hàng đợi "việc
 * hôm nay" xếp lead đến hạn nhắc — chưa trả lời lần nào lên trước
 * (ấm nhất, chờ lâu nhất trước), rồi nhắc lần 2, lần 3 — tối đa
 * LEAD_MAX_TOUCHES lần rồi dừng hẳn, không spam. Nhịp: trả lời ngay
 * khi thêm, nhắc nhẹ hôm sau, chào ấm lần cuối sau ~4 ngày nữa.
 * Chủ tự gửi trong đúng kênh khách đã liên hệ trước (không gửi tự
 * động, không nhảy kênh); tin chỉ dùng tên/dịch vụ/giá/giờ chủ đã
 * gõ — để trống thì trung tính, không bịa giá/giờ/giảm giá, không
 * cọc/gói trả trước/gift card. Khách nói STOP/không còn nhu cầu thì
 * đóng lead và không bao giờ xếp hàng lại; đã đặt thì ghi kết quả
 * `lead_rescue` vào MoneyReport (nằm trong clientsReturned, không
 * cộng đôi).
 */

export const LEAD_CHANNELS = [
  "instagram",
  "facebook",
  "sms",
  "call",
  "google",
  "other",
] as const;
export type LeadChannel = (typeof LEAD_CHANNELS)[number];

export function isLeadChannel(value: string): value is LeadChannel {
  return (LEAD_CHANNELS as readonly string[]).includes(value);
}

export type LeadStatus = "open" | "booked" | "closed" | "opted_out";

/** Tối đa 3 lần nhắc cho một lead rồi dừng — luật không bao giờ bẻ. */
export const LEAD_MAX_TOUCHES = 3;
/**
 * Sau lần nhắc thứ n (1-based), mấy ngày nữa mới đến hạn nhắc tiếp.
 * Lần 3 là lần cuối: không có ngày kế tiếp.
 */
export const LEAD_CADENCE_DAYS: Record<number, number> = { 1: 1, 2: 4 };

export interface Lead {
  id: number;
  name: string;
  channel: LeadChannel;
  /** Handle/số/email khách đã dùng liên hệ, chữ chủ gõ (tuỳ chọn). */
  contact: string;
  service: string;
  /** Giá chủ tự gõ, vd "$55" — không bao giờ tự sinh. */
  priceText: string;
  /** Giờ trống thật chủ tự gõ, vd "Thu 2pm or Sat 11am". */
  openTimes: string;
  status: LeadStatus;
  touches: number;
  /** Ngày khách hỏi (YYYY-MM-DD, ngày địa phương của tiệm). */
  askedDate: string;
  /** Ngày đến hạn nhắc kế tiếp; "" khi đã đóng/đủ 3 lần. */
  nextDueDate: string;
  lastTouchedDate: string;
  createdAt: string;
  updatedAt: string;
}

/** Lead còn nhắc được: đang mở và chưa đủ 3 lần. */
export function leadIsActionable(lead: Pick<Lead, "status" | "touches">): boolean {
  return lead.status === "open" && lead.touches < LEAD_MAX_TOUCHES;
}

/** Đến hạn nhắc hôm nay (hoặc đã quá hạn) theo ngày địa phương của tiệm. */
export function leadIsDueToday(
  lead: Pick<Lead, "status" | "touches" | "nextDueDate">,
  today: string,
): boolean {
  return (
    leadIsActionable(lead) &&
    isIsoDate(lead.nextDueDate) &&
    lead.nextDueDate <= today
  );
}

/**
 * Hàng đợi việc hôm nay: lead đến hạn, xếp theo số lần đã nhắc tăng
 * dần (chưa trả lời lần nào ấm nhất — lên trước), trong cùng nhóm ai
 * hỏi lâu hơn / quá hạn lâu hơn lên trước. Lead đã đóng, đã đặt, đã
 * opt-out hoặc đủ 3 lần không bao giờ xuất hiện.
 */
export function leadQueueToday<T extends Lead>(leads: T[], today: string): T[] {
  return leads
    .filter((lead) => leadIsDueToday(lead, today))
    .sort((a, b) => {
      if (a.touches !== b.touches) return a.touches - b.touches;
      if (a.nextDueDate !== b.nextDueDate) {
        return a.nextDueDate < b.nextDueDate ? -1 : 1;
      }
      if (a.askedDate !== b.askedDate) return a.askedDate < b.askedDate ? -1 : 1;
      return a.id - b.id;
    });
}

/** Lead đang mở nhưng chưa đến hạn nhắc (đang chờ nhịp). */
export function leadWaiting<T extends Lead>(leads: T[], today: string): T[] {
  return leads
    .filter((lead) => leadIsActionable(lead) && !leadIsDueToday(lead, today))
    .sort((a, b) =>
      a.nextDueDate === b.nextDueDate
        ? a.id - b.id
        : a.nextDueDate < b.nextDueDate
          ? -1
          : 1,
    );
}

/**
 * Ngày đến hạn nhắc kế tiếp sau khi chủ đánh dấu đã gửi lần thứ
 * `touchesAfter` vào ngày `today`. Đủ 3 lần thì "" (dừng hẳn).
 */
export function leadNextDueDate(touchesAfter: number, today: string): string {
  if (touchesAfter >= LEAD_MAX_TOUCHES) return "";
  const wait = LEAD_CADENCE_DAYS[touchesAfter];
  return wait ? addDaysIso(today, wait) : "";
}

/** Tuổi lead tính theo ngày từ lúc khách hỏi tới hôm nay (>= 0). */
export function leadAgeDays(askedDate: string, today: string): number {
  if (!isIsoDate(askedDate) || !isIsoDate(today)) return 0;
  const ms =
    Date.parse(`${today}T00:00:00Z`) - Date.parse(`${askedDate}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86400000));
}

function normalizeKeyPart(value: string): string {
  return (value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9@+]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Khoá chống trùng: cùng người + cùng kênh gốc. Có contact thì contact
 * là danh tính (handle/số/email chuẩn hoá); không có contact thì tên +
 * dịch vụ. Đổi cách viết hoa/dấu không tạo lead thứ hai.
 */
export function leadDedupeKey(input: {
  name: string;
  channel: string;
  contact?: string;
  service?: string;
}): string {
  const contact = normalizeKeyPart(input.contact ?? "").replace(/\s/g, "");
  const identity = contact
    ? `c:${contact}`
    : `n:${normalizeKeyPart(input.name)}|${normalizeKeyPart(input.service ?? "")}`;
  return `${input.channel}|${identity}`;
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export interface LeadMessageInput {
  salon: string;
  lead: Pick<Lead, "name" | "channel" | "service" | "priceText" | "openTimes" | "touches">;
  bookingLink?: string;
}

/**
 * Tin nhắc cá nhân hoá cho lần nhắc kế tiếp (touches 0/1/2 → trả lời
 * nhanh / nhắc nhẹ hôm sau / chào ấm lần cuối). Chỉ dùng chữ chủ đã
 * gõ: không giá thì xin ảnh để báo đúng, không giờ thì mời reply,
 * không bao giờ bịa giảm giá/cọc/gói trả trước/gift card. STOP chỉ
 * gắn cho SMS (kênh khách đã nhắn trước); DM/gọi thì không gắn STOP
 * giả — chủ gửi tay trong đúng cuộc trò chuyện gốc.
 */
export function buildLeadMessage(input: LeadMessageInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.lead.name, 40).split(" ")[0] || "";
  const service = clean(input.lead.service, 60);
  const price = clean(input.lead.priceText, 30);
  const times = clean(input.lead.openTimes, 60);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const what = service ? `a ${service}` : "that set";
  const cost = price
    ? ` ${service ? `A ${service}` : "That"} is ${price} at ${salon}.`
    : "";
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save your chair.";
  const askedVia =
    input.lead.channel === "call"
      ? "thanks for calling"
      : input.lead.channel === "google"
        ? "thanks for finding us"
        : "thanks for messaging";

  let body: string;
  if (input.lead.touches <= 0) {
    const priceLine = price
      ? cost
      : " Send us a photo of what you have in mind and we'll confirm the exact price for you — no surprises.";
    body = `${hi} ${salon} here — ${askedVia} about ${what} 💅${priceLine}${when} Want us to save one for you?${book}`;
  } else if (input.lead.touches === 1) {
    body = `${hi} ${salon} here — just floating this back up in case yesterday got busy 💅 Still thinking about ${what}?${cost}${when}${book}`;
  } else {
    body = `${hi} ${salon} here — we'll leave the ball in your court 💅 Whenever you're ready for ${what}, your chair is here.${cost}${when}${book}`;
  }
  return input.lead.channel === "sms" ? `${body} Reply STOP to opt out.` : body;
}
