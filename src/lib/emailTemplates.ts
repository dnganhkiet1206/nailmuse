import type { Locale } from "./i18n.ts";

export interface EmailContent {
  subject: string;
  text: string;
}

/** Transactional email copy follows the language the recipient is using in the app. */
export function verificationEmail(
  locale: Locale,
  link: string,
  hours: number,
): EmailContent {
  if (locale === "vi") {
    return {
      subject: "Xác minh email Polisha AI của bạn",
      text: [
        "Chào bạn,",
        "",
        `Xác nhận địa chỉ email này cho tài khoản Polisha AI. Liên kết chỉ dùng được một lần và hết hạn sau ${hours} giờ:`,
        "",
        link,
        "",
        "Sau khi xác minh, bạn sẽ mở khoá tính năng viết bằng AI trực tiếp và việc khôi phục mật khẩu hoạt động bình thường.",
        "Nếu bạn không tạo tài khoản Polisha AI, hãy bỏ qua email này.",
        "",
        "— Polisha AI",
      ].join("\n"),
    };
  }
  return {
    subject: "Verify your Polisha AI email",
    text: [
      "Hi,",
      "",
      `Confirm this email for your Polisha AI account. The link works once and expires in ${hours} hours:`,
      "",
      link,
      "",
      "Verifying unlocks live AI writing and keeps password recovery working.",
      "If you did not create a Polisha AI account, ignore this email.",
      "",
      "— Polisha AI",
    ].join("\n"),
  };
}

export function passwordResetEmail(
  locale: Locale,
  link: string,
  minutes: number,
): EmailContent {
  if (locale === "vi") {
    return {
      subject: "Đặt lại mật khẩu Polisha AI của bạn",
      text: [
        "Chào bạn,",
        "",
        `Dùng liên kết này để chọn mật khẩu mới cho Polisha AI. Liên kết hết hạn sau ${minutes} phút và chỉ dùng được một lần:`,
        "",
        link,
        "",
        "Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này — mật khẩu của bạn giữ nguyên.",
        "",
        "— Polisha AI",
      ].join("\n"),
    };
  }
  return {
    subject: "Reset your Polisha AI password",
    text: [
      "Hi,",
      "",
      `Use this link to choose a new Polisha AI password. It expires in ${minutes} minutes and can be used once:`,
      "",
      link,
      "",
      "If you did not ask for this, you can ignore this email — your password stays the same.",
      "",
      "— Polisha AI",
    ].join("\n"),
  };
}
