import type { Locale } from "../i18n";

// UI copy for the Review Booster kit. English is the source of truth; `vi`
// must match its shape exactly. Generated requests stay English for US clients.
const en = {
  sectionLabel: "Review booster",
  eyebrow: "More reviews, more bookings",
  title: "Review Booster kit",
  body: "One tap writes your counter card, a thank-you text, and a thank-you post — all asking every happy client the same honest way, with your Google review link included.",
  missingLinkLead: "Add your Google review link in",
  missingLinkLabel: "Salon settings",
  missingLinkRest: "first so clients land straight on the review form.",
  submit: "Write my Review Booster kit",
  submitting: "Writing your kit…",
  copy: "Copy",
  errors: {
    fallback: "Something went wrong. Please try again.",
    network: "Network error. Check your connection and try again.",
  },
};

export type BoosterDictionary = typeof en;

const vi: BoosterDictionary = {
  sectionLabel: "Tăng đánh giá",
  eyebrow: "Nhiều đánh giá hơn, nhiều lượt hẹn hơn",
  title: "Bộ Review Booster",
  body: "Một lần bấm là có thẻ để quầy, tin nhắn cảm ơn và bài đăng cảm ơn — tất cả đều mời khách vui lòng theo cùng một cách chân thành, kèm sẵn link đánh giá Google của tiệm.",
  missingLinkLead: "Hãy thêm link đánh giá Google trong",
  missingLinkLabel: "Cài đặt tiệm",
  missingLinkRest: "trước, để khách mở thẳng biểu mẫu đánh giá.",
  submit: "Viết bộ Review Booster",
  submitting: "Đang viết bộ nội dung…",
  copy: "Sao chép",
  errors: {
    fallback: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Kiểm tra kết nối rồi thử lại.",
  },
};

export function getBoosterDictionary(locale: Locale): BoosterDictionary {
  return locale === "vi" ? vi : en;
}
