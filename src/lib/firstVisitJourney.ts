import { visitsToPerk, type LoyaltySettings } from "./loyalty.ts";
import {
  dueDaysFor,
  hasChannelConsent,
  isRecentlyContacted,
  type RebookChannel,
  type SegmentClient,
} from "./rebook-segments.ts";

/**
 * Khách lần đầu → khách quen.
 *
 * Bài học từ reel loyalty (23–24/12/2026): khách lần đầu rất ưng,
 * nhưng ~3 tuần sau khi móng dài ra họ đặt tiệm xuất hiện trước trên
 * feed. Thắng bằng cách xuất hiện ĐÚNG LÚC refill của lần ghé thứ hai
 * kèm tiến độ dấu tới perk chi phí thấp — không giảm giá (chủ chịu
 * toàn bộ phần giảm), không cọc/gift card/gói trả trước.
 *
 * Nhận diện "lần đầu" bằng sổ điểm thật: đúng 1 lần cộng điểm (1 dấu).
 * Không đoán từ ngày tạo hồ sơ — khách import cũ không bị coi là mới.
 * Chỉ nhắn khách đã đồng ý đúng kênh và chưa nhắc 7 ngày qua; chủ tự
 * gửi, không gửi tự động, không giả vờ push/Wallet khi chưa có hạ tầng.
 */

export interface JourneyClient extends SegmentClient {
  /** Số lần cộng điểm thật từ sổ loyalty (mỗi lần ghé được đóng dấu). */
  loyaltyVisits?: number;
  loyaltyPoints?: number;
}

/** Đúng một dấu: đã ghé lần đầu và được đóng dấu, chưa quay lại lần hai. */
export function isFirstVisitClient(client: JourneyClient): boolean {
  return client.loyaltyVisits === 1;
}

/**
 * Cửa sổ lần ghé thứ hai: từ 3 ngày trước kỳ refill tới 14 ngày quá
 * kỳ. Sớm hơn thì móng chưa dài (nhắc là spam), muộn hơn 2 tuần thì
 * khách gần như đã làm ở tiệm khác — để nhóm quá kỳ/vắng xử lý.
 */
export const SECOND_VISIT_WINDOW = { dueInDays: 3, overdueDays: 14 } as const;

export function secondVisitDueDays(client: JourneyClient, now: Date): number {
  return dueDaysFor(client, now);
}

export function inSecondVisitWindow(client: JourneyClient, now: Date): boolean {
  if (!isFirstVisitClient(client)) return false;
  const due = dueDaysFor(client, now);
  return (
    Number.isFinite(due) &&
    due <= SECOND_VISIT_WINDOW.dueInDays &&
    due >= -SECOND_VISIT_WINDOW.overdueDays
  );
}

/**
 * Hàng đợi nhắc refill lần hai: khách lần đầu trong cửa sổ, đã đồng ý
 * đúng kênh, chưa nhắc 7 ngày. Quá kỳ lâu nhất lên trước (sắp mất),
 * rồi tới kỳ gần nhất. Trần mặc định 10 — một việc một chạm, không blast.
 */
export function secondVisitQueue<T extends JourneyClient>(
  clients: T[],
  channel: RebookChannel,
  now: Date = new Date(),
  limit = 10,
): T[] {
  return clients
    .filter(
      (client) =>
        inSecondVisitWindow(client, now) &&
        hasChannelConsent(client, channel) &&
        !isRecentlyContacted(client, now),
    )
    .sort((a, b) => dueDaysFor(a, now) - dueDaysFor(b, now))
    .slice(0, Math.max(0, limit));
}

/** Khách lần đầu trong cửa sổ nhưng chưa nhắn được (thiếu đồng ý/kênh). */
export function secondVisitWaiting<T extends JourneyClient>(
  clients: T[],
  channel: RebookChannel,
  now: Date = new Date(),
): number {
  return clients.filter(
    (client) =>
      inSecondVisitWindow(client, now) &&
      !(hasChannelConsent(client, channel) && !isRecentlyContacted(client, now)),
  ).length;
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SecondVisitTextInput {
  salon: string;
  clientName: string;
  service?: string;
  /** Hai giờ trống thật chủ tự nhập. Rỗng = mời khách chọn ngày. */
  timeA?: string;
  timeB?: string;
  bookingLink?: string;
  channel?: RebookChannel;
  /** Số điểm thật của khách; chỉ nhắc dấu khi loyalty đang bật. */
  loyaltyPoints?: number;
  loyalty?: LoyaltySettings | null;
}

/**
 * Tin nhắc refill lần hai: cảm ơn lần đầu, móng sắp dài, dấu tiến độ
 * còn mấy lần ghé tới perk, 2 giờ thật, STOP. Không bịa giảm giá/giờ/
 * khan hiếm, không guilt, không gắn review, không đòi tiền trước.
 */
export function buildSecondVisitText(input: SecondVisitTextInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const service = clean(input.service ?? "", 60);
  const times = [clean(input.timeA ?? "", 40), clean(input.timeB ?? "", 40)].filter(Boolean);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const svc = service ? `your ${service}` : "your set";

  let stamp = "";
  const settings = input.loyalty;
  const balance = input.loyaltyPoints ?? 0;
  if (settings?.enabled && balance > 0) {
    const visits = visitsToPerk(balance, settings);
    const perk = clean(settings.rewardPerk, 80);
    stamp =
      visits === 0
        ? ` Your first stamp already covers your reward: ${perk.charAt(0).toLowerCase()}${perk.slice(1)}.`
        : ` You already have your first stamp — ${visits} more visit${visits === 1 ? "" : "s"} to ${perk.charAt(0).toLowerCase()}${perk.slice(1)}.`;
  }

  const when = times.length
    ? ` I have ${times.join(" or ")} open — want me to hold one for your refill?`
    : " Reply with a day that works and I'll find you a quiet time for your refill.";
  const book = link ? ` Book here: ${link}` : "";
  const body = `${hi} ${salon} here 💅 Thanks for trusting us with ${svc} on your first visit — by now it's growing out, so a refill will keep it looking fresh.${stamp}${when}${book}`;
  return input.channel === "email"
    ? `${body}\n\nReply to this email to unsubscribe.`
    : `${body} Reply STOP to opt out.`;
}
