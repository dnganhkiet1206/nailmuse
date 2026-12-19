import type { Locale } from "../i18n";

const en = {
  nav: {
    overview: "Today",
    contentCalendar: "Create",
    campaigns: "Campaigns",
    reviewReplies: "Reviews",
    rebook: "Rebook",
    library: "Library",
    salonSettings: "Settings",
  },
  navShort: {
    home: "Today",
    posts: "Create",
    campaigns: "Campaigns",
    reviews: "Reviews",
    rebook: "Rebook",
    library: "Library",
    settings: "Settings",
  },
  navPrimary: "Primary",
  yourSalon: "Your salon",
  planSuffix: (plan: string) => `${plan} plan`,
  demoWorkspace: "Demo workspace",
  logOut: "Log out",
  loggingOut: "Logging out…",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  navigationMenu: "Navigation menu",
  skipToContent: "Skip to content",
  demoBanner: {
    lead: "You’re in a demo workspace.",
    rest: "It clears automatically after 24 hours — create a free account to keep your own salon content.",
    cta: "Create free account",
  },
  verifyBanner: {
    lead: "Verify your email",
    rest: (email: string) =>
      ` to unlock live AI writing. We sent a link to ${email} — drafts use templates until then.`,
    resend: "Resend link",
    sending: "Sending…",
    sent: "Link sent",
    failed: "We couldn’t send the email just now. Check your connection and try again.",
  },
};

export type ShellDictionary = typeof en;

const vi: ShellDictionary = {
  nav: {
    overview: "Hôm nay",
    contentCalendar: "Tạo bài",
    campaigns: "Chiến dịch",
    reviewReplies: "Review",
    rebook: "Nhắc khách",
    library: "Thư viện",
    salonSettings: "Cài đặt",
  },
  navShort: {
    home: "Hôm nay",
    posts: "Tạo bài",
    campaigns: "Chiến dịch",
    reviews: "Review",
    rebook: "Nhắc khách",
    library: "Thư viện",
    settings: "Cài đặt",
  },
  navPrimary: "Điều hướng chính",
  yourSalon: "Tiệm của bạn",
  planSuffix: (plan: string) => `Gói ${plan}`,
  demoWorkspace: "Không gian demo",
  logOut: "Đăng xuất",
  loggingOut: "Đang đăng xuất…",
  openMenu: "Mở menu",
  closeMenu: "Đóng menu",
  navigationMenu: "Menu điều hướng",
  skipToContent: "Bỏ qua tới nội dung",
  demoBanner: {
    lead: "Bạn đang ở không gian demo.",
    rest: "Không gian demo tự xoá sau 24 giờ — tạo tài khoản miễn phí để giữ nội dung của tiệm bạn.",
    cta: "Tạo tài khoản miễn phí",
  },
  verifyBanner: {
    lead: "Xác minh email",
    rest: (email: string) =>
      ` để mở khoá viết bằng AI trực tiếp. Chúng tôi đã gửi liên kết tới ${email} — trước đó bản nháp dùng mẫu soạn sẵn.`,
    resend: "Gửi lại liên kết",
    sending: "Đang gửi…",
    sent: "Đã gửi liên kết",
    failed: "Chưa gửi được email lúc này. Hãy kiểm tra kết nối và thử lại.",
  },
};

const DICTIONARIES: Record<Locale, ShellDictionary> = { en, vi };

export function getShellDictionary(locale: Locale): ShellDictionary {
  return DICTIONARIES[locale];
}
