import type { Locale } from "../i18n";

// UI copy for the Campaigns screen. English is the source of truth; `vi`
// must match its shape exactly. Message bodies, subject lines and tips come
// from the API and stay English — they are sent to the salon's US clients.
const en = {
  header: {
    eyebrow: "Campaigns",
    title: "Fill the calendar, bring clients back",
    body: "One message at a time: a slow-day text, a win-back note, a review request, or a holiday promo — written for SMS, email, or Instagram DM.",
    usageLine: (used: number, limit: number, plan: string) =>
      `${used}/${limit} used this month · ${plan}`,
  },
  salonPrompt: {
    body: "Add your salon name, booking link and offer in Settings so campaigns are ready to send.",
    cta: "Open settings",
  },
  form: {
    typeLegend: "What do you want this campaign to do?",
    channelLegend: "Where will you send it?",
    channelHints: {
      sms: "Short and conversational, under 300 characters, with an opt-out line.",
      email:
        "A friendly email with a subject line, body, and sign-off from your salon.",
      dm: "Casual and personal, like you’re messaging a regular client.",
    },
    offerLabel: "Offer to feature (optional)",
    offerPlaceholder: "e.g. Free accent nail with your first set",
    offerHint: "A low-cost perk beats % off — the owner absorbs the whole discount while techs are paid on the full price. Leave blank to keep it soft.",
    notesLabel: "Extra details (optional)",
    notesPlaceholder:
      "e.g. Openings this Tuesday 10am–2pm. New chrome colors just arrived.",
  },
  errors: {
    generic: "Something went wrong. Please try again.",
    network: "Network error. Please try again.",
    seePlans: "See plans",
  },
  actions: {
    upgrade: "Upgrade to keep creating",
    write: "Write campaign",
    writing: "Writing your campaign…",
  },
  usage: {
    remaining: (count: number) => `${count} left this month`,
    exhausted: (limit: number, plan: string) =>
      `You’ve used all ${limit} on the ${plan} plan this month. They reset on the 1st.`,
  },
  loading: {
    steps: [
      "Reading your salon profile…",
      "Finding the right angle for this campaign…",
      "Polishing the message so it sounds like you…",
    ],
  },
  results: {
    title: (count: number) =>
      `${count} campaign${count === 1 ? "" : "s"} ready to send`,
    savedByAi: "Saved to your library · written by AI",
    savedByTemplates: "Saved to your library · built-in templates",
    copyFromOwn: "Copy and send from your own phone or email",
  },
  card: {
    campaignFallback: "Campaign",
    chars: (count: number) => `${count} chars`,
    used: "Used",
    subjectLine: "Subject line",
    cta: "CTA",
    tipsTitle: "Tips before you send",
    copyMessage: "Copy message",
    edit: "Edit",
    markUsed: "Mark as used",
    markNew: "Mark as new",
    delete: "Delete",
  },
  empty: {
    title: "No campaign yet",
    body: "Pick a goal above and Polisha AI will write a message you can copy and send to your clients. Everything you generate is also saved to your library.",
  },
  toast: {
    campaignRemoved: "Campaign removed",
  },
};

export type CampaignDictionary = typeof en;

const vi: CampaignDictionary = {
  header: {
    eyebrow: "Chiến dịch",
    title: "Lấp kín lịch, kéo khách quay lại",
    body: "Mỗi lần một tin nhắn: tin cho ngày vắng khách, lời nhắn kéo khách cũ, lời mời đánh giá, hay khuyến mãi dịp lễ — viết cho SMS, email hoặc Instagram DM.",
    usageLine: (used, limit, plan) =>
      `Đã dùng ${used}/${limit} trong tháng này · ${plan}`,
  },
  salonPrompt: {
    body: "Thêm tên tiệm, link đặt lịch và ưu đãi trong Cài đặt để chiến dịch sẵn sàng gửi đi.",
    cta: "Mở cài đặt",
  },
  form: {
    typeLegend: "Bạn muốn chiến dịch này làm gì?",
    channelLegend: "Bạn sẽ gửi qua đâu?",
    channelHints: {
      sms: "Ngắn gọn, trò chuyện tự nhiên, dưới 300 ký tự và có dòng huỷ nhận tin.",
      email:
        "Email thân thiện gồm tiêu đề, nội dung và lời ký tên từ tiệm của bạn.",
      dm: "Thoải mái và gần gũi, như đang nhắn cho một khách quen.",
    },
    offerLabel: "Ưu đãi muốn giới thiệu (không bắt buộc)",
    offerPlaceholder: "VD: Tặng accent nail kèm set đầu tiên",
    offerHint: "Perk chi phí thấp hơn giảm % — chủ chịu toàn bộ phần giảm, thợ vẫn tính trên giá gốc. Để trống nếu muốn giữ nhẹ nhàng.",
    notesLabel: "Chi tiết thêm (không bắt buộc)",
    notesPlaceholder:
      "VD: Thứ Ba này còn trống 10g–14g. Màu chrome mới vừa về.",
  },
  errors: {
    generic: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Vui lòng thử lại.",
    seePlans: "Xem các gói",
  },
  actions: {
    upgrade: "Nâng cấp để tiếp tục tạo nội dung",
    write: "Viết chiến dịch",
    writing: "Đang viết chiến dịch của bạn…",
  },
  usage: {
    remaining: (count) => `Còn ${count} lượt trong tháng này`,
    exhausted: (limit, plan) =>
      `Bạn đã dùng hết ${limit} lượt của gói ${plan} trong tháng này. Lượt sẽ làm mới vào ngày 1.`,
  },
  loading: {
    steps: [
      "Đang đọc hồ sơ tiệm của bạn…",
      "Đang tìm hướng phù hợp cho chiến dịch này…",
      "Đang trau lại tin nhắn cho đúng giọng của bạn…",
    ],
  },
  results: {
    title: (count) => `${count} chiến dịch đã sẵn sàng gửi`,
    savedByAi: "Đã lưu vào thư viện · do AI viết",
    savedByTemplates: "Đã lưu vào thư viện · mẫu có sẵn",
    copyFromOwn: "Sao chép và gửi từ điện thoại hoặc email của bạn",
  },
  card: {
    campaignFallback: "Chiến dịch",
    chars: (count) => `${count} ký tự`,
    used: "Đã dùng",
    subjectLine: "Tiêu đề email",
    cta: "CTA",
    tipsTitle: "Mẹo trước khi gửi",
    copyMessage: "Sao chép tin nhắn",
    edit: "Sửa",
    markUsed: "Đánh dấu đã dùng",
    markNew: "Đánh dấu là mới",
    delete: "Xoá",
  },
  empty: {
    title: "Chưa có chiến dịch nào",
    body: "Chọn mục tiêu ở trên và Polisha AI sẽ viết tin nhắn để bạn sao chép và gửi cho khách. Mọi nội dung bạn tạo cũng được lưu vào thư viện.",
  },
  toast: {
    campaignRemoved: "Đã xoá chiến dịch",
  },
};

const DICTIONARIES: Record<Locale, CampaignDictionary> = { en, vi };

export function getCampaignDictionary(locale: Locale): CampaignDictionary {
  return DICTIONARIES[locale];
}
