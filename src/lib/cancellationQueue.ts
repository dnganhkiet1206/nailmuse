import {
  dueDaysFor,
  hasChannelConsent,
  isRecentlyContacted,
  type RebookChannel,
  type SegmentClient,
} from "./rebook-segments.ts";

/**
 * Cancellation fill queue — một ghế vừa trống, mời từng người một.
 *
 * Nghiên cứu 24/12/2026: ghế huỷ sát giờ gần như không bán lại được
 * nếu chủ blast toàn bộ danh sách (nhiều YES hơn ghế, khách giận) hoặc
 * đăng story chờ may rủi. Đối thủ (Perceny/Dael/Zenoti) đang bán đúng
 * cơ chế mời waitlist TỪNG NGƯỜI MỘT: người đầu tiên nhận giữ ghế,
 * im lặng thì chuyển người kế. Polisha làm bản nhẹ không đổi POS:
 * hàng đợi xếp từ danh sách khách sẵn có — chỉ khách đã consent đúng
 * kênh, có thông tin liên hệ kênh đó, chưa được nhắc 7 ngày qua
 * (luật không bao giờ bẻ của rebook-segments), và đã đến kỳ/quá kỳ
 * theo chu kỳ dịch vụ (dueDays <= 3) mới vào hàng. Xếp hạng: khớp
 * dịch vụ của ghế trống trước, rồi nhóm "còn ấm" (đến kỳ tới trễ
 * 5 tuần) theo độ trễ giảm dần, khách trôi xa hơn xếp sau theo độ
 * gần nhóm ấm. Chủ tự gửi từng tin (không gửi tự động), đánh dấu
 * đã gửi để chuyển người kế, khách nhận ghế thì ghi kết quả tiền
 * `cancellation_fill` vào MoneyReport — đã nằm trong clientsReturned,
 * không cộng đôi. Không giảm giá để lấp ghế (chủ chịu toàn bộ phần
 * giảm, thợ ăn giá gốc), không cọc/gói trả trước/gift card, giờ và
 * dịch vụ chỉ là chữ chủ tự gõ — để trống thì tin trung tính.
 */

export interface QueueClient extends SegmentClient {
  id: number;
  name: string;
  phone: string;
  email?: string;
  service: string;
}

/** Tối đa mời bao nhiêu người cho một ghế trước khi dừng. */
export const CANCELLATION_QUEUE_MAX = 5;
/** Đến kỳ trong ngần này ngày (hoặc đã quá kỳ) mới vào hàng đợi. */
export const QUEUE_DUE_WITHIN_DAYS = 3;
/** Nhóm còn ấm: trễ tối đa ngần này ngày vẫn xếp trước khách trôi xa. */
export const QUEUE_WARM_OVERDUE_DAYS = 38;

function normalizeService(value: string): string {
  return (value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Dịch vụ khách hay làm có khớp dịch vụ của ghế trống không. */
export function queueServiceMatch(clientService: string, slotService: string): boolean {
  const slot = normalizeService(slotService);
  if (!slot) return false;
  const own = normalizeService(clientService);
  if (!own) return false;
  if (own.includes(slot) || slot.includes(own)) return true;
  const slotWords = new Set(slot.split(" ").filter((w) => w.length >= 3));
  return own.split(" ").some((w) => w.length >= 3 && slotWords.has(w));
}

export interface QueuedClient<T extends QueueClient> {
  client: T;
  /** Ngày tới kỳ; âm = đã trễ. */
  dueDays: number;
  serviceMatch: boolean;
}

/**
 * Hàng đợi mời lấp một ghế trống, đã xếp hạng, tối đa
 * CANCELLATION_QUEUE_MAX người. Khách trong `excludeIds` (chủ đã bỏ
 * qua trong phiên này) không xuất hiện lại.
 */
export function cancellationQueue<T extends QueueClient>(
  clients: T[],
  channel: RebookChannel,
  slotService: string,
  now: Date = new Date(),
  excludeIds: ReadonlySet<number> = new Set(),
): QueuedClient<T>[] {
  const eligible: QueuedClient<T>[] = [];
  for (const client of clients) {
    if (excludeIds.has(client.id)) continue;
    if (!hasChannelConsent(client, channel)) continue;
    const reachable = channel === "sms" ? Boolean(client.phone?.trim()) : Boolean(client.email?.trim());
    if (!reachable) continue;
    if (isRecentlyContacted(client, now)) continue;
    const dueDays = dueDaysFor(client, now);
    if (!Number.isFinite(dueDays) || dueDays > QUEUE_DUE_WITHIN_DAYS) continue;
    eligible.push({
      client,
      dueDays,
      serviceMatch: queueServiceMatch(client.service, slotService),
    });
  }
  eligible.sort((a, b) => {
    if (a.serviceMatch !== b.serviceMatch) return a.serviceMatch ? -1 : 1;
    const aWarm = a.dueDays >= -QUEUE_WARM_OVERDUE_DAYS;
    const bWarm = b.dueDays >= -QUEUE_WARM_OVERDUE_DAYS;
    if (aWarm !== bWarm) return aWarm ? -1 : 1;
    // Nhóm ấm: trễ nhất trước (sắp trôi mất). Nhóm xa: gần nhóm ấm nhất trước.
    return aWarm ? a.dueDays - b.dueDays : b.dueDays - a.dueDays;
  });
  return eligible.slice(0, CANCELLATION_QUEUE_MAX);
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export interface CancellationOfferInput {
  salon: string;
  clientName: string;
  /** Giờ ghế trống chủ tự gõ, vd "today 2pm". Rỗng = không nêu giờ. */
  slot?: string;
  /** Dịch vụ của ghế trống chủ tự gõ, vd "gel fill". */
  slotService?: string;
  bookingLink?: string;
  channel?: RebookChannel;
}

/**
 * Tin mời một khách nhận ghế vừa trống: tên riêng, một giờ thật,
 * một reply YES, không áp lực, STOP. Không bịa giờ/dịch vụ/giảm giá,
 * không cọc/trả trước/gift card, không khan hiếm giả — ghế là thật
 * vì chủ vừa nhập, và chỉ một người được mời tại một thời điểm.
 */
export function buildCancellationOfferText(input: CancellationOfferInput): string {
  const salon = clean(input.salon, 60) || "our salon";
  const first = clean(input.clientName, 40).split(" ")[0] || "";
  const slot = clean(input.slot ?? "", 60);
  const service = clean(input.slotService ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const hi = first ? `Hi ${first}!` : "Hi!";
  const chair = slot
    ? `a chair just opened ${slot}`
    : "a chair just opened up";
  const forService = service ? ` for a ${service}` : "";
  const book = link ? ` Book here: ${link}` : "";
  const body = `${hi} ${salon} here 💅 ${chair.charAt(0).toUpperCase()}${chair.slice(1)}${forService}, and I thought of you first. Want it? Reply YES and it's yours — if the timing doesn't work, no worries at all.${book}`;
  return input.channel === "email"
    ? `${body}\n\nReply to this email to unsubscribe.`
    : `${body} Reply STOP to opt out.`;
}
