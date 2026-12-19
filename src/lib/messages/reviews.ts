import type { Locale } from "../i18n";

// Review Reply Studio copy. English is the source of truth; `vi` must match
// its shape exactly. The product rules stay true in both languages: replies
// are public, the owner copies and posts them on Google, and we never offer
// money back, never ask for a review to be changed, and never quote the
// owner's private notes.
const en = {
  eyebrow: "Review replies",
  title: "Reply to Google reviews, calmly",
  description:
    "Paste a review and get a short, polite public reply you copy and post yourself. We never offer refunds or discounts in replies, and never ask anyone to change a review.",
  usagePill: (used: number, limit: number, plan: string) =>
    `${used}/${limit} used this month · ${plan}`,
  salonMissing: {
    body: "Add your salon name and booking link in Settings so replies are signed correctly and sound like you.",
    cta: "Open settings",
  },
  form: {
    ratingLegend: "How many stars did the client leave?",
    starLabel: (value: number) => `${value} star${value === 1 ? "" : "s"}`,
    ratingHintHappy:
      "Happy review: warm thanks and a gentle invite back. No hype.",
    ratingHintUnhappy:
      "Unhappy review: sincere apology and an invite to talk privately — no blame, no arguing, no offers of money or freebies.",
    reviewerName: "Reviewer name (optional)",
    reviewerPlaceholder: "e.g. Maria T.",
    reviewText: "Review text",
    reviewPlaceholder: "Paste the review as it appears on Google…",
    reviewHelp:
      "Copy the review exactly as it appears on Google. Don’t include personal or private information.",
    charCount: (length: number, max: number) => `${length} / ${max} characters`,
    notes: "Your side of the story (optional, never quoted publicly)",
    notesPlaceholder:
      "e.g. We already called her to apologize and fixed the shape for free.",
    notesHelp:
      "Used only to keep the reply accurate. It is never copied into the public reply.",
    samples: {
      label: "No review handy? Load an example:",
      happy: "5-star example",
      unhappy: "2-star example",
      note: "Example only — written in English for your US clients. Edit it or paste the real review before writing.",
    },
    seePlans: "See plans",
    upgrade: "Upgrade to keep creating",
    submit: "Write reply",
    submitting: "Writing your reply…",
    remaining: (count: number) => `${count} left this month`,
    limitReached: (limit: number, plan: string) =>
      `You’ve used all ${limit} on the ${plan} plan this month. They reset on the 1st.`,
  },
  loadingSteps: [
    "Reading the review carefully…",
    "Finding a calm, human reply…",
    "Checking it follows our safe-reply rules…",
  ],
  results: {
    title: (count: number) =>
      `${count} ${count === 1 ? "reply" : "replies"} ready to post`,
    savedLine: (source: string) =>
      `Saved to your library · ${
        source === "ai" ? "written by AI" : "built-in templates"
      }`,
    googlePill: "Copy and paste it on Google",
  },
  card: {
    fallbackTitle: "Review reply",
    used: "Used",
    copyReply: "Copy reply",
    markAsNew: "Mark as new",
    markAsUsed: "Mark as used",
  },
  empty: {
    title: "No replies yet",
    body: "Pick the star rating above, paste the Google review, and Polisha AI will write a polite public reply you can edit, copy, and post yourself.",
  },
  toastRemoved: "Reply removed",
  errors: {
    generic: "Something went wrong. Please try again.",
    network: "Network error. Please try again.",
    reviewTooShort: "Paste the review text first (at least 5 characters).",
  },
};

export type ReviewDictionary = typeof en;

const vi: ReviewDictionary = {
  eyebrow: "Trả lời đánh giá",
  title: "Trả lời đánh giá Google thật điềm tĩnh",
  description:
    "Dán một đánh giá và nhận câu trả lời công khai ngắn gọn, lịch sự để bạn tự sao chép và đăng. Chúng tôi không bao giờ đề nghị hoàn tiền hay giảm giá trong câu trả lời, và không bao giờ yêu cầu ai sửa hay xoá đánh giá.",
  usagePill: (used: number, limit: number, plan: string) =>
    `${used}/${limit} lượt dùng tháng này · ${plan}`,
  salonMissing: {
    body: "Thêm tên tiệm và link đặt lịch trong Cài đặt để câu trả lời được ký đúng và nghe đúng giọng của bạn.",
    cta: "Mở cài đặt",
  },
  form: {
    ratingLegend: "Khách để lại mấy sao?",
    starLabel: (value: number) => `${value} sao`,
    ratingHintHappy:
      "Đánh giá hài lòng: cảm ơn ấm áp và một lời mời quay lại nhẹ nhàng. Không cường điệu.",
    ratingHintUnhappy:
      "Đánh giá chưa hài lòng: xin lỗi chân thành và mời trao đổi riêng — không đổ lỗi, không tranh cãi, không đề nghị tiền hay quà tặng.",
    reviewerName: "Tên người đánh giá (không bắt buộc)",
    reviewerPlaceholder: "ví dụ: Maria T.",
    reviewText: "Nội dung đánh giá",
    reviewPlaceholder: "Dán đánh giá đúng như hiển thị trên Google…",
    reviewHelp:
      "Sao chép đánh giá đúng như trên Google. Đừng đưa thông tin cá nhân hay riêng tư vào.",
    charCount: (length: number, max: number) => `${length} / ${max} ký tự`,
    notes: "Phía bạn trong câu chuyện (không bắt buộc, không bao giờ trích công khai)",
    notesPlaceholder:
      "ví dụ: Tiệm đã gọi xin lỗi và sửa lại bộ móng miễn phí cho cô ấy.",
    notesHelp:
      "Chỉ dùng để câu trả lời chính xác hơn. Nội dung này không bao giờ được đưa vào câu trả lời công khai.",
    samples: {
      label: "Chưa có đánh giá sẵn? Điền thử ví dụ:",
      happy: "Ví dụ 5 sao",
      unhappy: "Ví dụ 2 sao",
      note: "Chỉ là ví dụ — viết bằng tiếng Anh để đăng cho khách Mỹ. Hãy sửa lại hoặc dán đánh giá thật trước khi viết câu trả lời.",
    },
    seePlans: "Xem các gói",
    upgrade: "Nâng cấp để tiếp tục tạo nội dung",
    submit: "Viết câu trả lời",
    submitting: "Đang viết câu trả lời…",
    remaining: (count: number) => `Còn ${count} lượt trong tháng này`,
    limitReached: (limit: number, plan: string) =>
      `Bạn đã dùng hết ${limit} lượt của gói ${plan} trong tháng này. Lượt dùng làm mới vào ngày 1.`,
  },
  loadingSteps: [
    "Đang đọc đánh giá thật kỹ…",
    "Đang tìm một câu trả lời điềm tĩnh, tự nhiên…",
    "Đang kiểm tra để câu trả lời đúng quy tắc an toàn…",
  ],
  results: {
    title: (count: number) => `${count} câu trả lời sẵn sàng đăng`,
    savedLine: (source: string) =>
      `Đã lưu vào thư viện · ${source === "ai" ? "do AI viết" : "từ mẫu có sẵn"}`,
    googlePill: "Sao chép rồi dán lên Google",
  },
  card: {
    fallbackTitle: "Trả lời đánh giá",
    used: "Đã dùng",
    copyReply: "Sao chép câu trả lời",
    markAsNew: "Đánh dấu là mới",
    markAsUsed: "Đánh dấu đã dùng",
  },
  empty: {
    title: "Chưa có câu trả lời nào",
    body: "Chọn số sao ở trên, dán đánh giá Google, Polisha AI sẽ viết câu trả lời công khai lịch sự để bạn tự sửa, sao chép và đăng.",
  },
  toastRemoved: "Đã xoá câu trả lời",
  errors: {
    generic: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Vui lòng thử lại.",
    reviewTooShort: "Hãy dán nội dung đánh giá trước (ít nhất 5 ký tự).",
  },
};

const DICTIONARIES: Record<Locale, ReviewDictionary> = { en, vi };

export function getReviewDictionary(locale: Locale): ReviewDictionary {
  return DICTIONARIES[locale];
}
