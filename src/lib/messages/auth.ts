import type { Locale } from "../i18n";

const en = {
  form: {
    panelTitle: "A week of nail salon marketing, written while your coffee cools.",
    panelBody:
      "Captions, promos and client win-backs that sound like you — built for manicures, pedicures, gel, Gel-X and nail art.",
    perks: [
      "7 free generations (calendar, campaign, reply, photo caption or booster) every month",
      "A full week of posts in about 60 seconds",
      "Promos, win-backs and review requests",
      "Built for US nail salons",
    ],
    signupTitle: "Create your free account",
    loginTitle: "Welcome back",
    signupSubtitle:
      "Start with 7 free generations (calendar, campaign, reply, photo caption or booster) every month. No card required.",
    loginSubtitle: "Log in to your salon’s marketing workspace.",
    salonName: "Salon name",
    salonNamePlaceholder: "e.g. Luxe Nails & Spa",
    email: "Email",
    emailPlaceholder: "you@yoursalon.com",
    password: "Password",
    passwordPlaceholderNew: (min: number) => `At least ${min} characters`,
    passwordPlaceholderLogin: "Your password",
    show: "Show",
    hide: "Hide",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgot: "Forgot your password?",
    pending: "Please wait…",
    createAccount: "Create free account",
    logIn: "Log in",
    or: "or",
    openingDemo: "Opening demo…",
    tryDemo: "Try the demo workspace — no signup",
    demoHint: "Explore Luxe Nails & Spa, a sample salon account.",
    haveAccount: "Already have an account?",
    newTo: "New to Polisha AI?",
    createFreeLink: "Create a free account",
    loginLink: "Log in",
    termsPrefix: "By continuing you agree to our ",
    termsLink: "Terms of Service",
    termsMid: " and ",
    privacyLink: "Privacy Policy",
    termsSuffix: ".",
    demoError: "Could not open the demo right now. Please try again.",
    resetSuccess:
      "Password updated. Log in with your new password.",
  },
  forgot: {
    title: "Forgot your password?",
    body: "Enter your account email and we’ll send a one-time reset link.",
    email: "Email",
    emailPlaceholder: "you@yoursalon.com",
    sending: "Sending…",
    send: "Send reset link",
    remembered: "Remembered it?",
    logIn: "Log in",
    sentDefault:
      "If an account exists for that email, a reset link is on its way.",
  },
  reset: {
    title: "Choose a new password",
    body: (min: number) =>
      `At least ${min} characters. You’ll be signed out everywhere and can log in with the new password.`,
    missingPrefix: "This reset link is missing its token. Request a new one from the ",
    missingLink: "forgot password",
    missingSuffix: " page.",
    newPassword: "New password",
    placeholder: (min: number) => `At least ${min} characters`,
    updating: "Updating…",
    update: "Update password",
  },
  verify: {
    titleWorking: "Verifying your email…",
    titleDone: "Email verified",
    titleError: "Link not valid",
    working: "One moment while we confirm your address.",
    done: "Live AI writing is unlocked for your salon. Welcome to Polisha AI.",
    openApp: "Open Polisha AI",
    invalidFallback: "This verification link is invalid or expired.",
    networkError: "Network error. Please try the link again.",
  },
  changeEmail: {
    title: "Confirm your new email",
    body: (email: string) =>
      email
        ? `Move your Polisha AI account to ${email}? Your current email stays active until you confirm, and you’ll be signed out everywhere.`
        : "Move your Polisha AI account to the new email address? Your current email stays active until you confirm, and you’ll be signed out everywhere.",
    confirm: "Yes, change my email",
    confirming: "Changing…",
    titleDone: "Email changed",
    done: (email: string) =>
      email
        ? `Your account email is now ${email}. Log in with the new address to continue.`
        : "Your account email has been changed. Log in with the new address to continue.",
    logIn: "Log in with new email",
    titleError: "Link not valid",
    invalidFallback:
      "This email change link is invalid or expired. Request a new one from Settings.",
    networkError: "Network error. Please try again.",
    openSettings: "Open Settings",
  },
};

export type AuthDictionary = typeof en;

const vi: AuthDictionary = {
  form: {
    panelTitle:
      "Một tuần marketing cho tiệm nail, viết xong trước khi ly cà phê nguội.",
    panelBody:
      "Caption, khuyến mãi và tin nhắn kéo khách cũ đúng giọng bạn — làm riêng cho manicure, pedicure, gel, Gel-X và nail art.",
    perks: [
      "7 lượt tạo (lịch, chiến dịch, trả lời review, caption ảnh hoặc booster) miễn phí mỗi tháng",
      "Cả tuần bài đăng trong khoảng 60 giây",
      "Khuyến mãi, kéo khách cũ và lời mời đánh giá",
      "Làm riêng cho tiệm nail ở Mỹ",
    ],
    signupTitle: "Tạo tài khoản miễn phí",
    loginTitle: "Chào mừng trở lại",
    signupSubtitle:
      "Bắt đầu với 7 lượt tạo (lịch, chiến dịch, trả lời review, caption ảnh hoặc booster) miễn phí mỗi tháng. Không cần thẻ.",
    loginSubtitle: "Đăng nhập vào không gian marketing của tiệm bạn.",
    salonName: "Tên tiệm",
    salonNamePlaceholder: "VD: Luxe Nails & Spa",
    email: "Email",
    emailPlaceholder: "you@yoursalon.com",
    password: "Mật khẩu",
    passwordPlaceholderNew: (min: number) => `Ít nhất ${min} ký tự`,
    passwordPlaceholderLogin: "Mật khẩu của bạn",
    show: "Hiện",
    hide: "Ẩn",
    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
    forgot: "Quên mật khẩu?",
    pending: "Vui lòng đợi…",
    createAccount: "Tạo tài khoản miễn phí",
    logIn: "Đăng nhập",
    or: "hoặc",
    openingDemo: "Đang mở bản demo…",
    tryDemo: "Dùng thử không gian demo — không cần đăng ký",
    demoHint: "Khám phá Luxe Nails & Spa, tài khoản tiệm mẫu.",
    haveAccount: "Đã có tài khoản?",
    newTo: "Mới đến với Polisha AI?",
    createFreeLink: "Tạo tài khoản miễn phí",
    loginLink: "Đăng nhập",
    termsPrefix: "Khi tiếp tục, bạn đồng ý với ",
    termsLink: "Điều khoản dịch vụ",
    termsMid: " và ",
    privacyLink: "Chính sách quyền riêng tư",
    termsSuffix: ".",
    demoError: "Không thể mở bản demo lúc này. Vui lòng thử lại.",
    resetSuccess: "Đã cập nhật mật khẩu. Hãy đăng nhập bằng mật khẩu mới.",
  },
  forgot: {
    title: "Quên mật khẩu?",
    body: "Nhập email tài khoản và chúng tôi sẽ gửi liên kết đặt lại mật khẩu dùng một lần.",
    email: "Email",
    emailPlaceholder: "you@yoursalon.com",
    sending: "Đang gửi…",
    send: "Gửi liên kết đặt lại",
    remembered: "Đã nhớ ra?",
    logIn: "Đăng nhập",
    sentDefault:
      "Nếu email này có tài khoản, liên kết đặt lại mật khẩu đang được gửi tới.",
  },
  reset: {
    title: "Chọn mật khẩu mới",
    body: (min: number) =>
      `Ít nhất ${min} ký tự. Bạn sẽ bị đăng xuất khỏi mọi thiết bị và có thể đăng nhập bằng mật khẩu mới.`,
    missingPrefix:
      "Liên kết đặt lại này thiếu mã xác nhận. Hãy yêu cầu liên kết mới từ trang ",
    missingLink: "quên mật khẩu",
    missingSuffix: ".",
    newPassword: "Mật khẩu mới",
    placeholder: (min: number) => `Ít nhất ${min} ký tự`,
    updating: "Đang cập nhật…",
    update: "Cập nhật mật khẩu",
  },
  verify: {
    titleWorking: "Đang xác minh email…",
    titleDone: "Đã xác minh email",
    titleError: "Liên kết không hợp lệ",
    working: "Vui lòng đợi trong giây lát để xác nhận địa chỉ email.",
    done: "Đã mở khoá viết bằng AI trực tiếp cho tiệm của bạn. Chào mừng đến với Polisha AI.",
    openApp: "Mở Polisha AI",
    invalidFallback: "Liên kết xác minh này không hợp lệ hoặc đã hết hạn.",
    networkError: "Lỗi mạng. Vui lòng thử lại liên kết.",
  },
  changeEmail: {
    title: "Xác nhận email mới của bạn",
    body: (email: string) =>
      email
        ? `Chuyển tài khoản Polisha AI của bạn sang ${email}? Email hiện tại vẫn hoạt động cho đến khi bạn xác nhận, và bạn sẽ bị đăng xuất khỏi mọi thiết bị.`
        : "Chuyển tài khoản Polisha AI của bạn sang địa chỉ email mới? Email hiện tại vẫn hoạt động cho đến khi bạn xác nhận, và bạn sẽ bị đăng xuất khỏi mọi thiết bị.",
    confirm: "Có, đổi email của tôi",
    confirming: "Đang đổi…",
    titleDone: "Đã đổi email",
    done: (email: string) =>
      email
        ? `Email tài khoản của bạn giờ là ${email}. Hãy đăng nhập bằng địa chỉ mới để tiếp tục.`
        : "Email tài khoản của bạn đã được đổi. Hãy đăng nhập bằng địa chỉ mới để tiếp tục.",
    logIn: "Đăng nhập bằng email mới",
    titleError: "Liên kết không hợp lệ",
    invalidFallback:
      "Liên kết đổi email này không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới trong Cài đặt.",
    networkError: "Lỗi mạng. Vui lòng thử lại.",
    openSettings: "Mở Cài đặt",
  },
};

export function getAuthDictionary(locale: Locale): AuthDictionary {
  return locale === "vi" ? vi : en;
}
