import type { Locale } from "../i18n";

// UI copy for the "Fill my chair" rescue bundle. English is the source of
// truth; `vi` must match its shape exactly. Generated posts and texts stay
// English — they are written for the salon's US clients.
const en = {
  sectionLabel: "Fill my chair",
  eyebrow: "Empty chairs cost money",
  title: "Fill my chair — rescue bundle",
  body: "Slow day? Tell Polisha AI when chairs are open and get a post, a text message, and a story ready to send in one tap.",
  form: {
    whenLabel: "When are chairs open?",
    whenPlaceholder: "today 2–5pm",
    serviceLabel: "Service (optional)",
    servicePlaceholder: "Gel-X full set",
    incentiveLabel: "Incentive (optional)",
    incentivePlaceholder: "$10 off today only",
  },
  submit: "Fill my chair",
  submitting: "Writing your bundle…",
  copy: "Copy",
  errors: {
    fallback: "Something went wrong. Please try again.",
    network: "Network error. Check your connection and try again.",
  },
};

export type RescueDictionary = typeof en;

const vi: RescueDictionary = {
  sectionLabel: "Lấp ghế trống",
  eyebrow: "Ghế trống là tiền trôi đi",
  title: "Lấp ghế trống — gói cứu ngày vắng",
  body: "Ngày vắng khách? Cho Polisha AI biết lúc nào tiệm trống để nhận ngay một bài đăng, một tin nhắn và một story gửi đi chỉ trong một lần bấm.",
  form: {
    whenLabel: "Lúc nào tiệm có ghế trống?",
    whenPlaceholder: "hôm nay 2–5 giờ chiều",
    serviceLabel: "Dịch vụ (không bắt buộc)",
    servicePlaceholder: "Gel-X full set",
    incentiveLabel: "Ưu đãi (không bắt buộc)",
    incentivePlaceholder: "Giảm $10 chỉ hôm nay",
  },
  submit: "Lấp ghế trống",
  submitting: "Đang viết gói nội dung…",
  copy: "Sao chép",
  errors: {
    fallback: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Kiểm tra kết nối rồi thử lại.",
  },
};

export function getRescueDictionary(locale: Locale): RescueDictionary {
  return locale === "vi" ? vi : en;
}
