import { rescueClients } from "./januaryRescue.ts";
import {
  dueDaysFor,
  followUpSentThisCycle,
  hasChannelConsent,
  type RebookChannel,
  type SegmentClient,
} from "./rebook-segments.ts";

/**
 * Hai bước nối tiếp sau January Rescue (22/12/2026):
 *
 * 1) Review ask đúng lúc: khách vừa đặt lịch quay lại (chủ bấm "Đã đặt
 *    lịch" từ danh sách cứu lịch) là lúc ấm nhất để xin Google review —
 *    họ đã từng đến và vừa chọn quay lại. Luật không thương lượng:
 *    xin review TRUNG THỰC từ mọi khách như nhau (không gating theo mức
 *    hài lòng, không mồi 5 sao/tích cực), không gắn giảm giá/quà đổi
 *    review (Google cấm), chỉ nhắn kênh đã consent, và cooldown 90 ngày
 *    cho mỗi khách để không bao giờ xin hai lần trong một mùa.
 *
 * 2) Slow-day perk window: ghế trống lặp lại đúng khối Tue–Thu
 *    trưa–chiều. Khung giờ vắng kế tiếp gắn thẳng danh sách khách ĐẾN KỲ
 *    nhắn được (consent kênh + chưa nhắc 7 ngày — cùng luật rescue),
 *    perk chi phí thấp mặc định thay giảm % (chủ chịu toàn bộ phần giảm,
 *    thợ ăn giá gốc — cảnh báo biên ở perkMarginWarning/marginGuard).
 *    Không cọc/gift card/gói trả trước cho khách tiệm, không gửi tự động.
 */

export const REVIEW_ASK_COOLDOWN_DAYS = 90;
const DAY_MS = 86400000;

export interface ReviewAskClient extends SegmentClient {
  reviewAskedAt?: string;
}

export type ReviewAskBlock = "no-consent" | "cooldown";

export interface ReviewAskEligibility {
  ok: boolean;
  reason: ReviewAskBlock | null;
  /** Ngày được xin lại (ISO date) khi đang trong cooldown. */
  eligibleAgainAt: string | null;
}

export function reviewAskEligibility(
  client: ReviewAskClient,
  channel: RebookChannel,
  now: Date = new Date(),
): ReviewAskEligibility {
  if (!hasChannelConsent(client, channel)) {
    return { ok: false, reason: "no-consent", eligibleAgainAt: null };
  }
  const asked = client.reviewAskedAt ? Date.parse(client.reviewAskedAt) : NaN;
  if (Number.isFinite(asked)) {
    const age = now.getTime() - asked;
    if (age >= 0 && age < REVIEW_ASK_COOLDOWN_DAYS * DAY_MS) {
      return {
        ok: false,
        reason: "cooldown",
        eligibleAgainAt: new Date(asked + REVIEW_ASK_COOLDOWN_DAYS * DAY_MS)
          .toISOString()
          .slice(0, 10),
      };
    }
  }
  return { ok: true, reason: null, eligibleAgainAt: null };
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ReviewAskInput {
  salon: string;
  clientName: string;
  /** Link Google review chủ đã lưu trong Settings; rỗng = mời tìm trên Google, không bịa link. */
  reviewLink?: string;
  channel?: RebookChannel;
  locale?: "en" | "vi";
}

/**
 * Tin xin review trung thực sau khi khách đặt lịch quay lại. Cùng một
 * lời xin cho mọi khách: kể trải nghiệm thật, tốt hay chưa tốt đều
 * được nghe. Không sao, không quà, không giảm giá, không guilt.
 */
export function buildReviewAskText(input: ReviewAskInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const link = clean(input.reviewLink ?? "", 200);
  const vi = input.locale === "vi";
  const body = vi
    ? `${first ? `Chào ${first}!` : "Chào bạn!"} ${salon} cảm ơn bạn đã đặt lịch quay lại 💅 Nếu có một phút, bạn kể thật trải nghiệm của mình trên Google giúp tiệm nhé — tốt hay chưa tốt, tiệm đều muốn nghe để làm tốt hơn.${link ? ` Link review: ${link}` : ` Bạn tìm “${salon}” trên Google là thấy.`} Cảm ơn bạn nhiều!`
    : `${first ? `Hi ${first}!` : "Hi!"} ${salon} here 💅 Thank you for booking with us again. If you have a minute, would you share your honest experience on Google? Good or not-so-good, we genuinely want to hear it so we can do better.${link ? ` Review link: ${link}` : ` Just search “${salon}” on Google.`} Thank you so much!`;
  if (input.channel === "email") {
    return vi
      ? `${body}\n\nTrả lời email này để hủy nhận tin.`
      : `${body}\n\nReply to this email to unsubscribe.`;
  }
  return vi ? `${body} Nhắn STOP để hủy nhận tin.` : `${body} Reply STOP to opt out.`;
}

// ---------- Slow-day perk window (Tue–Thu) ----------

export interface SlowDayWindow {
  /** Ngày đầu khung (ISO date, giờ địa phương của máy chủ/chủ). */
  start: string;
  /** Ngày cuối khung — luôn là thứ Năm của cùng tuần khung. */
  end: string;
  labelEn: string;
  labelVi: string;
}

function isoLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Khung vắng Tue–Thu kế tiếp: đang trong Tue–Thu thì khung là hôm nay
 * đến thứ Năm tuần này; Fri–Mon thì Tue–Thu tuần tới. Không bao giờ
 * mời khách vào khung đã qua.
 */
export function slowDayWindow(now: Date = new Date()): SlowDayWindow {
  const day = now.getDay(); // 0 Sun … 6 Sat
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (day >= 2 && day <= 4) {
    // Đang trong khung: bắt đầu hôm nay.
  } else {
    const untilTuesday = (2 - day + 7) % 7 || 7;
    start.setDate(start.getDate() + untilTuesday);
  }
  const end = new Date(start);
  // Thứ Năm của khung: nếu start là Tue thì +2, Wed +1, Thu +0.
  end.setDate(end.getDate() + (4 - start.getDay()));
  const sameMonth = start.getMonth() === end.getMonth();
  const labelEn = sameMonth
    ? `${MONTHS_EN[start.getMonth()]} ${start.getDate()}–${end.getDate()}`
    : `${MONTHS_EN[start.getMonth()]} ${start.getDate()} – ${MONTHS_EN[end.getMonth()]} ${end.getDate()}`;
  const labelVi = sameMonth
    ? `${start.getDate()}–${end.getDate()}/${start.getMonth() + 1}`
    : `${start.getDate()}/${start.getMonth() + 1} – ${end.getDate()}/${end.getMonth() + 1}`;
  return { start: isoLocal(start), end: isoLocal(end), labelEn, labelVi };
}

/** Perk giờ vắng chi phí thấp — mặc định cái đầu tiên, không phải giảm %. */
export const SLOW_DAY_PERKS = [
  { id: "accent", en: "a free accent nail", vi: "Tặng accent nail" },
  { id: "paraffin", en: "a free paraffin dip", vi: "Tặng paraffin" },
  { id: "massage", en: "a free 5-minute hand massage", vi: "Tặng massage tay 5 phút" },
  { id: "soakoff", en: "free gel soak-off with your new set", vi: "Miễn phí tháo gel kèm set mới" },
] as const;

export const DEFAULT_SLOW_DAY_PERK: string = SLOW_DAY_PERKS[0].en;

/**
 * Danh sách gắn với khung giờ vắng: đúng khách ĐẾN KỲ (rescue due)
 * nhắn được trên kênh đã chọn — consent + chưa nhắc 7 ngày.
 */
export function slowDayClients<T extends SegmentClient>(
  clients: T[],
  channel: RebookChannel,
  now: Date = new Date(),
): T[] {
  return rescueClients(clients, "due", channel, now);
}

export interface SlowDayTextInput {
  salon: string;
  clientName: string;
  service?: string;
  /** Nhãn khung Tue–Thu, vd "Dec 22–24" từ slowDayWindow. */
  windowLabel: string;
  timeA?: string;
  timeB?: string;
  /** Perk chủ chọn/ghi; rỗng = perk chi phí thấp mặc định. */
  perk?: string;
  bookingLink?: string;
  channel?: RebookChannel;
  /** Loyalty reason-to-return line (real balance only, see loyalty.ts). */
  loyaltyLine?: string;
}

/**
 * Tin giờ vắng cho một khách đến kỳ: khung Tue–Thu thật, 2 giờ thật
 * chủ nhập, perk chỉ trong khung vắng. Không bịa giảm giá/khan hiếm,
 * không cọc/trả trước/gift card.
 */
export function buildSlowDayText(input: SlowDayTextInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const service = clean(input.service ?? "", 60);
  const perk = clean(input.perk ?? "", 80) || DEFAULT_SLOW_DAY_PERK;
  const windowLabel = clean(input.windowLabel, 40);
  const times = [clean(input.timeA ?? "", 40), clean(input.timeB ?? "", 40)].filter(Boolean);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const svc = service ? `your ${service}` : "your next set";
  const when = times.length
    ? ` I have ${times.join(" or ")} open — want me to hold one for you?`
    : " Reply with a Tue–Thu time that works and I'll hold a quiet chair for you.";
  const book = link ? ` Book here: ${link}` : "";
  const perkSentence = `${perk.charAt(0).toUpperCase()}${perk.slice(1)} is on us during those quiet hours.`;
  const loyalty = clean(input.loyaltyLine ?? "", 200);
  const points = loyalty ? ` ${loyalty}` : "";
  const body = `${hi} ${salon} here 💅 ${svc.charAt(0).toUpperCase()}${svc.slice(1)} is due for a refresh, and our quietest chairs are Tue–Thu${windowLabel ? ` (${windowLabel})` : ""}. ${perkSentence}${points}${when}${book}`;
  return input.channel === "email"
    ? `${body}\n\nReply to this email to unsubscribe.`
    : `${body} Reply STOP to opt out.`;
}

// ---------- Second touch: one gentle follow-up, then stop ----------

/**
 * Nghiên cứu 26/12/2026 (Ruta/AdminifAI): tháng vắng thắng bằng nhắn
 * khách quá kỳ theo thứ tự + MỘT follow-up cho người chưa trả lời với
 * giờ còn trống thật, rồi dừng. App trước đây sau 7 ngày đưa khách trở
 * lại segment như chưa từng nhắn — chủ hoặc quên hẳn, hoặc nhắc lặp vô
 * hạn. Hàng đợi này tách đúng nhóm "đã nhắn 7–21 ngày, chưa đặt, chưa
 * follow-up chu kỳ này"; gửi xong ghi mốc và mọi segment marketing
 * dừng nhắc khách đó tới lần đến tiếp theo (không lần ba).
 */
export const SECOND_TOUCH_MIN_DAYS = 7;
export const SECOND_TOUCH_MAX_DAYS = 21;
/** Quá kỳ hơn mức này là win-back dài hạn, không phải follow-up nhẹ. */
export const SECOND_TOUCH_MAX_OVERDUE_DAYS = 45;

export interface SecondTouchRow<T extends SegmentClient> {
  client: T;
  dueDays: number;
  contactedDaysAgo: number;
}

export function secondTouchQueue<T extends SegmentClient>(
  clients: T[],
  channel: RebookChannel,
  now: Date = new Date(),
): SecondTouchRow<T>[] {
  const rows: SecondTouchRow<T>[] = [];
  for (const client of clients) {
    if (!hasChannelConsent(client, channel)) continue;
    if (followUpSentThisCycle(client)) continue;
    const contacted = client.lastContactedAt
      ? Date.parse(client.lastContactedAt)
      : NaN;
    if (!Number.isFinite(contacted)) continue;
    const ageDays = Math.floor((now.getTime() - contacted) / DAY_MS);
    if (ageDays < SECOND_TOUCH_MIN_DAYS || ageDays > SECOND_TOUCH_MAX_DAYS) continue;
    const visit = Date.parse(`${client.lastVisit}T12:00:00`);
    if (!Number.isFinite(visit) || visit >= contacted) continue;
    const dueDays = dueDaysFor(client, now);
    if (!Number.isFinite(dueDays)) continue;
    if (dueDays > 3 || dueDays < -SECOND_TOUCH_MAX_OVERDUE_DAYS) continue;
    rows.push({ client, dueDays, contactedDaysAgo: ageDays });
  }
  return rows.sort((a, b) => a.dueDays - b.dueDays);
}

export interface SecondTouchTextInput {
  salon: string;
  clientName: string;
  service?: string;
  timeA?: string;
  timeB?: string;
  bookingLink?: string;
  channel?: RebookChannel;
}

/**
 * Tin nhắc lại duy nhất: nhẹ, giờ thật chủ chọn, nói thẳng sẽ không
 * nhắc nữa. Không giảm giá leo thang, không guilt, không cọc/gift
 * card/gói trả trước, không bịa giờ/khan hiếm.
 */
export function buildSecondTouchText(input: SecondTouchTextInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const service = clean(input.service ?? "", 60);
  const times = [clean(input.timeA ?? "", 40), clean(input.timeB ?? "", 40)].filter(Boolean);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const svc = service ? ` for your ${service}` : "";
  const when = times.length
    ? ` I still have ${times.join(" or ")} open if either works for you.`
    : " Reply with a day that works and I'll find you a chair.";
  const book = link ? ` Book here: ${link}` : "";
  const body = `${hi} ${salon} here 💅 Just floating this back up${svc} — no rush at all.${when}${book} And no worries if the timing is off: I won't keep nudging, just reply whenever you're ready.`;
  return input.channel === "email"
    ? `${body}\n\nReply to this email to unsubscribe.`
    : `${body} Reply STOP to opt out.`;
}
