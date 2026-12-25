/**
 * Checkout rebook script — chốt lịch kế tiếp tại ghế, trước khi khách rời tiệm.
 *
 * Nghiên cứu 25/12/2026 (Ruta/KIM-PBA, NZRK, Rework): tháng 1 doanh số
 * salon thấp hơn tháng 12 ~8–12%, và tiền mất là lượt khách không xảy
 * ra. Khoảnh khắc rẻ nhất để giữ lượt kế tiếp là lúc khách còn ở ghế,
 * đang ưng kết quả: thợ nêu thời điểm refresh theo chu kỳ dịch vụ (lời
 * khuyên nghề, không phải chào bán), quầy đưa hai lựa chọn cụ thể thay
 * vì hỏi mở "when do you want to come back?". Khách nói "I'll call"
 * thì không ép — xin phép nhắc một lần qua kênh khách chọn (consent
 * thật, nối vào hàng đợi rebook). Khách chưa chắc lịch thì giữ chỗ
 * tentative + nhắc trước, đổi giờ bằng một reply.
 *
 * Trung thực theo cấu trúc: ngày đến kỳ tính từ chu kỳ dịch vụ đã
 * nghiên cứu (serviceCycles), giờ trống chỉ là chữ chủ tiệm tự gõ —
 * để trống thì script hỏi "same day and time around <ngày>", không
 * bịa giờ trống/khan hiếm, không giảm giá để mua lịch hẹn (giảm ăn
 * thẳng phần chủ giữ), không cọc/gói trả trước/gift card.
 * Thuần template: không tốn lượt AI.
 */

export const CHECKOUT_SERVICES = [
  { value: "gel", labelEn: "Gel polish", labelVi: "Sơn gel", cycleDays: 18, rangeEn: "2–3 weeks" },
  { value: "acrylic", labelEn: "Acrylic fill", labelVi: "Đắp bột / fill", cycleDays: 18, rangeEn: "2–3 weeks" },
  { value: "gel-x", labelEn: "Gel-X", labelVi: "Gel-X", cycleDays: 21, rangeEn: "about 3 weeks" },
  { value: "dip", labelEn: "Dip powder", labelVi: "Dip / bột nhúng", cycleDays: 25, rangeEn: "3–4 weeks" },
  { value: "pedicure", labelEn: "Pedicure", labelVi: "Pedicure / chân nước", cycleDays: 35, rangeEn: "about 5 weeks" },
  { value: "regular", labelEn: "Regular polish", labelVi: "Sơn thường", cycleDays: 14, rangeEn: "about 2 weeks" },
] as const;

export type CheckoutService = (typeof CHECKOUT_SERVICES)[number]["value"];

export function isCheckoutService(value: string): value is CheckoutService {
  return CHECKOUT_SERVICES.some((service) => service.value === value);
}

function clean(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** "Thu, Jan 15" — ngày thật tính từ chu kỳ, không phải giờ trống bịa. */
export function formatDueLabel(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export interface CheckoutRebookInput {
  service: CheckoutService;
  /** Tên thợ, chỉ dùng ở câu quầy lễ tân; để trống thì trung tính. */
  techName?: string;
  /** Hai giờ trống thật do chủ gõ, vd "Thu Jan 15 at 11am or Sat Jan 17 at noon". */
  times?: string;
  /** Ngày hôm nay (ngày khách đang ở ghế); mặc định ngày hiện tại. */
  today?: Date;
}

export interface CheckoutScriptLine {
  key: "ask" | "yes" | "ill-call" | "not-sure" | "front-desk";
  labelEn: string;
  labelVi: string;
  /** Câu tiếng Anh thợ/quầy nói nguyên văn. */
  say: string;
  /** Nghĩa tiếng Việt ngắn để thợ hiểu mình đang nói gì. */
  glossVi: string;
}

export interface CheckoutRebookScript {
  cycleDays: number;
  dueLabel: string;
  altLabel: string;
  lines: CheckoutScriptLine[];
  /** Toàn bộ thẻ dạng chữ để copy/dán/in cho quầy. */
  cardText: string;
}

export function buildCheckoutRebookScript(
  input: CheckoutRebookInput,
): CheckoutRebookScript {
  const preset =
    CHECKOUT_SERVICES.find((service) => service.value === input.service) ??
    CHECKOUT_SERVICES[0];
  const techName = clean(input.techName ?? "", 40);
  const times = clean(input.times ?? "", 120);
  const today = input.today ?? new Date();
  const due = addDays(today, preset.cycleDays);
  const alt = addDays(due, 3);
  const dueLabel = formatDueLabel(due);
  const altLabel = formatDueLabel(alt);
  const serviceEn = preset.labelEn.toLowerCase();

  const offer = times
    ? `I have ${times} — which one works for you?`
    : `Want me to hold the same day and time around ${dueLabel}, or ${altLabel} instead?`;

  const lines: CheckoutScriptLine[] = [
    {
      key: "ask",
      labelEn: "In the chair — name the timing, offer two choices",
      labelVi: "Tại ghế — nêu thời điểm, đưa 2 lựa chọn",
      say: `Your ${serviceEn} will want a refresh in ${preset.rangeEn}, around ${dueLabel}. ${offer}`,
      glossVi: `Nêu chu kỳ ${preset.labelVi.toLowerCase()} rồi đưa 2 lựa chọn cụ thể — hỏi "lúc nào" chứ không hỏi "có muốn đặt không".`,
    },
    {
      key: "yes",
      labelEn: "She says yes — confirm and promise the reminder",
      labelVi: "Khách gật — chốt và hứa nhắc trước",
      say: times
        ? `Perfect, you're all set. We'll send a reminder the day before — just reply if you need to move it.`
        : `Perfect, I'll pencil you in around ${dueLabel}. We'll send a reminder before — just reply if you need to move it.`,
      glossVi: "Chốt ngay, nhắc trước một ngày, đổi giờ bằng một reply.",
    },
    {
      key: "ill-call",
      labelEn: "“I'll call later” — ask permission to remind once",
      labelVi: "“Để tôi gọi sau” — xin phép nhắc một lần",
      say: `No problem at all. Can I send you one reminder when it's time, around ${dueLabel}? Text or email — whichever you prefer.`,
      glossVi: "Không ép. Xin đồng ý nhắc đúng một lần qua kênh khách chọn, rồi ghi vào danh sách nhắc lại.",
    },
    {
      key: "not-sure",
      labelEn: "Not sure of her schedule — pencil it in, easy to move",
      labelVi: "Chưa chắc lịch — giữ chỗ tentative, đổi dễ",
      say: `Let's pencil in around ${dueLabel} for now so you don't lose your spot. We'll remind you before, and moving it is one quick reply — no pressure.`,
      glossVi: "Giữ chỗ tạm, nhắc trước, đổi giờ một reply — không cọc, không áp lực.",
    },
    {
      key: "front-desk",
      labelEn: "At the front desk — back up the tech's timing",
      labelVi: "Quầy lễ tân — nối tiếp lời thợ",
      say: techName
        ? `${techName} suggests a refresh around ${dueLabel}. ${offer}`
        : `Your tech suggests a refresh around ${dueLabel}. ${offer}`,
      glossVi: "Quầy nhắc lại thời điểm thợ đã nêu và đưa 2 lựa chọn — không hỏi mở.",
    },
  ];

  const cardText = [
    `Checkout rebook card — ${preset.labelEn} (refresh around ${dueLabel})`,
    ...lines.map((line) => `${line.labelEn}:\n“${line.say}”`),
    "Only offer times that are really open. No discount needed — the next visit is care, not a sale.",
  ].join("\n\n");

  return { cycleDays: preset.cycleDays, dueLabel, altLabel, lines, cardText };
}
