import type { Locale } from "../i18n";

// Browser tab / SEO titles for app and auth pages. English is the source of
// truth; `vi` must match its shape exactly. Body copy lives in each screen's
// own dictionary.
const en = {
  login: "Log in",
  signup: "Create your account",
  forgotPassword: "Forgot password",
  resetPassword: "Reset password",
  verifyEmail: "Verify email",
  overview: "Overview",
  contentCalendar: "Content calendar",
  campaigns: "Campaigns",
  reviewReplies: "Review replies",
  rebook: "Rebook reminders",
  library: "Library",
  salonSettings: "Salon settings",
};

export type MetaDictionary = typeof en;

const vi: MetaDictionary = {
  login: "Đăng nhập",
  signup: "Tạo tài khoản",
  forgotPassword: "Quên mật khẩu",
  resetPassword: "Đặt lại mật khẩu",
  verifyEmail: "Xác minh email",
  overview: "Tổng quan",
  contentCalendar: "Lịch nội dung",
  campaigns: "Chiến dịch",
  reviewReplies: "Trả lời đánh giá",
  rebook: "Nhắc khách quay lại",
  library: "Thư viện",
  salonSettings: "Cài đặt tiệm",
};

const DICTIONARIES: Record<Locale, MetaDictionary> = { en, vi };

export function getMetaDictionary(locale: Locale): MetaDictionary {
  return DICTIONARIES[locale];
}
