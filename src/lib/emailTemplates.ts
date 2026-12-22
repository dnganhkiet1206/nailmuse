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

/** Sent to the NEW address: the account email only changes on click. */
export function emailChangeConfirmEmail(
  locale: Locale,
  link: string,
  minutes: number,
  currentEmail: string,
): EmailContent {
  if (locale === "vi") {
    return {
      subject: "Xác nhận đổi email Polisha AI của bạn",
      text: [
        "Chào bạn,",
        "",
        `Tài khoản Polisha AI hiện dùng email ${currentEmail} vừa yêu cầu chuyển sang địa chỉ này. Bấm liên kết dưới đây để xác nhận — email tài khoản chỉ đổi khi bạn bấm, liên kết chỉ dùng được một lần và hết hạn sau ${minutes} phút:`,
        "",
        link,
        "",
        "Sau khi đổi, bạn sẽ đăng nhập bằng địa chỉ email mới này và cần đăng nhập lại trên mọi thiết bị.",
        "Nếu bạn không yêu cầu đổi email, hãy bỏ qua email này — tài khoản giữ nguyên địa chỉ cũ.",
        "",
        "— Polisha AI",
      ].join("\n"),
    };
  }
  return {
    subject: "Confirm your Polisha AI email change",
    text: [
      "Hi,",
      "",
      `The Polisha AI account currently using ${currentEmail} asked to move to this address. Click the link below to confirm — your account email only changes when you click, the link works once, and it expires in ${minutes} minutes:`,
      "",
      link,
      "",
      "After the change you will log in with this new address and need to sign in again on every device.",
      "If you did not ask to change your email, ignore this message — your account keeps its current address.",
      "",
      "— Polisha AI",
    ].join("\n"),
  };
}

/** Sent to the OLD address when a change is requested (early warning). */
export function emailChangeRequestedNotice(
  locale: Locale,
  newEmail: string,
  minutes: number,
): EmailContent {
  if (locale === "vi") {
    return {
      subject: "Yêu cầu đổi email Polisha AI",
      text: [
        "Chào bạn,",
        "",
        `Chúng tôi vừa nhận yêu cầu đổi email tài khoản Polisha AI của bạn sang ${newEmail}. Email chỉ thực sự đổi khi liên kết xác nhận gửi tới địa chỉ mới được bấm (hết hạn sau ${minutes} phút).`,
        "",
        "Nếu bạn không yêu cầu việc này, hãy đổi mật khẩu ngay trong Cài đặt và kiểm tra lại tài khoản.",
        "",
        "— Polisha AI",
      ].join("\n"),
    };
  }
  return {
    subject: "Polisha AI email change requested",
    text: [
      "Hi,",
      "",
      `We received a request to change your Polisha AI account email to ${newEmail}. The email only actually changes if the confirmation link sent to the new address is clicked (it expires in ${minutes} minutes).`,
      "",
      "If you did not request this, change your password in Settings right away and review your account.",
      "",
      "— Polisha AI",
    ].join("\n"),
  };
}

/** Sent to the OLD address after the change completes. */
export function emailChangedNotice(
  locale: Locale,
  newEmail: string,
): EmailContent {
  if (locale === "vi") {
    return {
      subject: "Email Polisha AI của bạn đã được đổi",
      text: [
        "Chào bạn,",
        "",
        `Email tài khoản Polisha AI của bạn đã được đổi sang ${newEmail}. Từ giờ hãy đăng nhập bằng địa chỉ mới; mọi phiên đăng nhập cũ đã bị đăng xuất.`,
        "",
        "Nếu bạn không thực hiện việc này, hãy liên hệ hỗ trợ ngay và đổi mật khẩu sau khi lấy lại quyền truy cập.",
        "",
        "— Polisha AI",
      ].join("\n"),
    };
  }
  return {
    subject: "Your Polisha AI email was changed",
    text: [
      "Hi,",
      "",
      `Your Polisha AI account email has been changed to ${newEmail}. Log in with the new address from now on; all previous sessions have been signed out.`,
      "",
      "If you did not do this, contact support right away and change your password once you regain access.",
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
