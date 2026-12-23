import type { Locale } from "../i18n";

const en = {
  page: {
    eyebrow: "Salon settings",
    title: "Tell Polisha AI about your salon",
    body: "The more Polisha AI knows, the more every caption and campaign sounds like your salon — not a generic template.",
    writingMode: "Writing mode:",
    aiOn: "Live AI writing is on — drafts are written fresh from your salon profile.",
    aiOff:
      "Drafts are written from built-in nail salon templates tuned to your profile.",
    paymentLead: "Payment received.",
    paymentRest:
      "Your new plan activates within a few seconds — if the plan below still shows the old one, refresh this page.",
    checkoutCancelled:
      "Checkout cancelled — no charge was made and your plan is unchanged.",
    sectionsLabel: "Settings sections",
    nav: {
      profile: "Salon profile",
      password: "Password",
      email: "Email",
      plan: "Plan & billing",
      publishing: "Direct publishing",
    },
  },
  profile: {
    title: "Salon profile",
    body: "Everything you write here shapes your captions, campaigns, hashtags and posting ideas. You can change it anytime.",
    salonName: "Salon name",
    salonNamePlaceholder: "e.g. Luxe Nails & Spa",
    city: "City & state",
    cityPlaceholder: "e.g. Austin, TX",
    services: "Services & prices",
    servicesPlaceholder:
      "Classic Manicure $30\nGel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40",
    servicesHelp:
      "One service per line with the price. The first service is treated as your signature service in captions.",
    specialties: "Specialties",
    specialtiesPlaceholder: "e.g. Gel-X, chrome, cat-eye, bridal sets",
    bookingLink: "Booking link",
    bookingLinkPlaceholder: "https://yoursalon.com/book",
    reviewLink: "Google review link (optional)",
    reviewLinkPlaceholder: "https://g.page/r/your-salon/review",
    reviewLinkHelp:
      "Used by Review Booster so happy clients land straight on your Google review form.",
    voiceTone: "Voice & tone",
    audience: "Who are your clients? (optional)",
    audiencePlaceholder: "e.g. Women 25–45, students, brides, regulars",
    offer: "Current offer (optional)",
    offerPlaceholder: "e.g. Free accent nail with your first set",
    offerHelp:
      "Only write offers you actually run — Polisha AI never invents a discount. Prefer a low-cost perk over % off: you absorb the whole discount while techs are paid on the full price.",
    saved: "Saved. Your next calendar or campaign will use these details.",
    saving: "Saving…",
    saveChanges: "Save changes",
    savedButton: "Saved",
    unsaved: "You have unsaved changes.",
    shortcutHint: " Press ⌘S to save.",
    changesApply: "Changes apply to everything you generate next.",
    errors: {
      invalidLink: "Booking link must start with http:// or https://",
      pickTone: "Please pick a tone.",
      saveFailed: "Could not save your settings. Please try again.",
    },
  },
  password: {
    title: "Password",
    demo:
      "You’re in a temporary demo workspace, which uses a one-time guest login, so there’s no password to change here. Create a free account to set your own password.",
    body: (min: number) =>
      `Use at least ${min} characters. Changing your password keeps you logged in on this device.`,
    current: "Current password",
    new: "New password",
    confirm: "Confirm new password",
    mismatch: "The new passwords don’t match.",
    minError: (min: number) =>
      `New password must be at least ${min} characters.`,
    maxError: (max: number) =>
      `New password must be at most ${max} characters.`,
    changeFailed: "Could not change your password. Please try again.",
    updated: "Password updated. Use your new password next time you log in.",
    updating: "Updating…",
    change: "Change password",
  },
  email: {
    title: "Account email",
    demo:
      "You’re in a temporary demo workspace, so the account email can’t be changed here. Create a free account to use your own email.",
    current: (email: string) => `Current email: ${email}`,
    body: "Enter a new email and your current password. We’ll send a confirmation link to the new address — your email only changes when you click it, and you’ll need to log in again with the new address.",
    newEmail: "New email",
    newEmailPlaceholder: "you@yoursalon.com",
    currentPassword: "Current password",
    sending: "Sending link…",
    send: "Send confirmation link",
    sent: (email: string, minutes: number) =>
      `Confirmation link sent to ${email}. It expires in ${minutes} minutes — your email stays the same until you click it. We also notified your current address.`,
    changeFailed: "Could not start the email change. Please try again.",
  },
  account: {
    planUsage: "Plan & usage",
    planSuffix: (plan: string) => `${plan} plan`,
    signedInAs: "Signed in as",
    usedThisMonth: "Used this month",
    usageOf: (used: number, limit: number) => `${used} of ${limit} used`,
    monthlyUsage: "Monthly usage",
    current: "Current",
    perMonth: "/ month",
    planBlurb: {
      free: "Try Polisha AI with a few weeks of content on us.",
      starter: "For a salon posting every week.",
      pro: "For busy salons filling the calendar every week.",
    } as Record<string, string>,
    planLimit: (limit: number) =>
      `${limit} generations (calendar, campaign, reply, photo caption or booster) per month.`,
    currentPlan: "Your current plan",
    openingCheckout: "Opening checkout…",
    downgrade: "Downgrade in billing",
    upgradeTo: (name: string) => `Upgrade to ${name}`,
    billingNote:
      "Paid plans are billed through Stripe. You can change or cancel anytime; access continues until the end of the paid period.",
    trialNoteEligible:
      "Paid plans start with a 14-day free trial — once per account. Cancel anytime during the trial and you won’t be charged; if you subscribe again later, billing starts right away, with no second trial.",
    trialNoteUsed:
      "Your 14-day free trial is once per account and has already been used, so a new paid plan bills immediately — cancelling and subscribing again doesn’t start a second trial.",
    manageBilling: "Manage billing",
    yourData: "Your data",
    dataBody:
      "Download a JSON copy of your profile, content, clients/consent, publishing and automation state, outcomes and attribution. Deleting your account removes its data immediately and can’t be undone (a one-way trial-abuse hash and Stripe billing records may be retained).",
    exportData: "Export my data (.json)",
    deletePasswordPlaceholder: "Current password (to delete)",
    deletePasswordAria:
      "Current password, required to delete your account",
    deleting: "Deleting…",
    deleteAccount: "Delete my account",
    confirmTitle: "Delete your account permanently?",
    confirmBody:
      "Your salon profile and all saved content will be deleted, and any paid plan will be cancelled first. This cannot be undone.",
    keepAccount: "Keep my account",
    confirmDelete: "Yes, delete permanently",
    demoNote:
      "This is a temporary demo workspace. It’s cleared automatically after 24 hours, so account deletion is turned off here. Create a free account to keep your own salon content.",
    errors: {
      billingUnavailable: "Billing is unavailable right now.",
      deleteFailed: "Could not delete your account. Please try again.",
      enterPassword: "Enter your current password to delete your account.",
    },
  },
};

export type SettingsDictionary = typeof en;

const vi: SettingsDictionary = {
  page: {
    eyebrow: "Cài đặt tiệm",
    title: "Cho Polisha AI biết về tiệm của bạn",
    body: "Polisha AI càng biết nhiều, caption và chiến dịch càng giống tiệm bạn — không phải mẫu chung chung.",
    writingMode: "Chế độ viết:",
    aiOn: "Đang dùng AI trực tiếp — bản nháp được viết mới dựa trên hồ sơ tiệm của bạn.",
    aiOff:
      "Bản nháp được viết từ mẫu soạn sẵn cho tiệm nail theo hồ sơ của bạn.",
    paymentLead: "Đã nhận thanh toán.",
    paymentRest:
      "Gói mới sẽ kích hoạt trong vài giây — nếu bên dưới vẫn hiện gói cũ, hãy tải lại trang này.",
    checkoutCancelled:
      "Đã huỷ thanh toán — bạn chưa bị trừ tiền và gói hiện tại không đổi.",
    sectionsLabel: "Các mục cài đặt",
    nav: {
      profile: "Hồ sơ tiệm",
      password: "Mật khẩu",
      email: "Email",
      plan: "Gói & thanh toán",
      publishing: "Đăng bài trực tiếp",
    },
  },
  profile: {
    title: "Hồ sơ tiệm",
    body: "Mọi thông tin bạn điền ở đây định hình caption, chiến dịch, hashtag và ý tưởng đăng bài. Bạn có thể sửa bất cứ lúc nào.",
    salonName: "Tên tiệm",
    salonNamePlaceholder: "VD: Luxe Nails & Spa",
    city: "Thành phố & bang",
    cityPlaceholder: "VD: Austin, TX",
    services: "Dịch vụ & giá",
    servicesPlaceholder:
      "Classic Manicure $30\nGel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40",
    servicesHelp:
      "Mỗi dòng một dịch vụ kèm giá. Dịch vụ đầu tiên được xem là dịch vụ chủ lực của tiệm trong caption.",
    specialties: "Dịch vụ đặc trưng",
    specialtiesPlaceholder: "VD: Gel-X, chrome, cat-eye, móng cô dâu",
    bookingLink: "Link đặt lịch",
    bookingLinkPlaceholder: "https://yoursalon.com/book",
    reviewLink: "Link đánh giá Google (không bắt buộc)",
    reviewLinkPlaceholder: "https://g.page/r/tiem-cua-ban/review",
    reviewLinkHelp:
      "Dùng cho Review Booster để khách vui lòng mở thẳng biểu mẫu đánh giá Google của tiệm.",
    voiceTone: "Giọng văn & phong cách",
    audience: "Khách hàng của bạn là ai? (không bắt buộc)",
    audiencePlaceholder: "VD: Phụ nữ 25–45, sinh viên, cô dâu, khách quen",
    offer: "Ưu đãi hiện tại (không bắt buộc)",
    offerPlaceholder: "VD: Tặng accent nail kèm set đầu tiên",
    offerHelp:
      "Chỉ ghi ưu đãi bạn thực sự áp dụng — Polisha AI không tự bịa khuyến mãi. Ưu tiên perk chi phí thấp thay giảm %: chủ chịu toàn bộ phần giảm, thợ vẫn tính trên giá gốc.",
    saved: "Đã lưu. Lịch nội dung hoặc chiến dịch tiếp theo sẽ dùng thông tin này.",
    saving: "Đang lưu…",
    saveChanges: "Lưu thay đổi",
    savedButton: "Đã lưu",
    unsaved: "Bạn có thay đổi chưa lưu.",
    shortcutHint: " Nhấn ⌘S để lưu.",
    changesApply: "Thay đổi áp dụng cho mọi nội dung tạo tiếp theo.",
    errors: {
      invalidLink: "Link đặt lịch phải bắt đầu bằng http:// hoặc https://",
      pickTone: "Vui lòng chọn một phong cách.",
      saveFailed: "Không lưu được cài đặt. Vui lòng thử lại.",
    },
  },
  password: {
    title: "Mật khẩu",
    demo:
      "Bạn đang ở không gian demo tạm thời, dùng đăng nhập khách một lần nên không có mật khẩu để đổi ở đây. Hãy tạo tài khoản miễn phí để đặt mật khẩu riêng.",
    body: (min: number) =>
      `Dùng ít nhất ${min} ký tự. Đổi mật khẩu vẫn giữ bạn đăng nhập trên thiết bị này.`,
    current: "Mật khẩu hiện tại",
    new: "Mật khẩu mới",
    confirm: "Xác nhận mật khẩu mới",
    mismatch: "Mật khẩu mới không khớp nhau.",
    minError: (min: number) =>
      `Mật khẩu mới phải có ít nhất ${min} ký tự.`,
    maxError: (max: number) =>
      `Mật khẩu mới tối đa ${max} ký tự.`,
    changeFailed: "Không đổi được mật khẩu. Vui lòng thử lại.",
    updated: "Đã cập nhật mật khẩu. Hãy dùng mật khẩu mới ở lần đăng nhập tới.",
    updating: "Đang cập nhật…",
    change: "Đổi mật khẩu",
  },
  email: {
    title: "Email tài khoản",
    demo:
      "Bạn đang ở không gian demo tạm thời nên không đổi được email tài khoản tại đây. Hãy tạo tài khoản miễn phí để dùng email của riêng bạn.",
    current: (email: string) => `Email hiện tại: ${email}`,
    body: "Nhập email mới và mật khẩu hiện tại. Chúng tôi sẽ gửi liên kết xác nhận tới địa chỉ mới — email chỉ đổi khi bạn bấm vào liên kết, và bạn sẽ cần đăng nhập lại bằng địa chỉ mới.",
    newEmail: "Email mới",
    newEmailPlaceholder: "you@yoursalon.com",
    currentPassword: "Mật khẩu hiện tại",
    sending: "Đang gửi liên kết…",
    send: "Gửi liên kết xác nhận",
    sent: (email: string, minutes: number) =>
      `Đã gửi liên kết xác nhận tới ${email}. Liên kết hết hạn sau ${minutes} phút — email của bạn giữ nguyên cho đến khi bạn bấm vào. Chúng tôi cũng đã thông báo tới địa chỉ hiện tại.`,
    changeFailed: "Không bắt đầu được việc đổi email. Vui lòng thử lại.",
  },
  account: {
    planUsage: "Gói & mức sử dụng",
    planSuffix: (plan: string) => `Gói ${plan}`,
    signedInAs: "Đăng nhập bằng",
    usedThisMonth: "Đã dùng tháng này",
    usageOf: (used: number, limit: number) => `Đã dùng ${used}/${limit}`,
    monthlyUsage: "Mức sử dụng trong tháng",
    current: "Đang dùng",
    perMonth: "/ tháng",
    planBlurb: {
      free: "Dùng thử Polisha AI với vài tuần nội dung miễn phí.",
      starter: "Cho tiệm đăng bài mỗi tuần.",
      pro: "Cho tiệm đông khách, kín lịch mỗi tuần.",
    },
    planLimit: (limit: number) =>
      `${limit} lượt tạo (lịch, chiến dịch, trả lời review, caption ảnh hoặc booster) mỗi tháng.`,
    currentPlan: "Gói hiện tại của bạn",
    openingCheckout: "Đang mở trang thanh toán…",
    downgrade: "Hạ gói trong trang thanh toán",
    upgradeTo: (name: string) => `Nâng cấp lên ${name}`,
    billingNote:
      "Gói trả phí được thanh toán qua Stripe. Bạn có thể đổi hoặc huỷ bất cứ lúc nào; quyền truy cập vẫn kéo dài đến hết kỳ đã trả.",
    trialNoteEligible:
      "Gói trả phí bắt đầu bằng 14 ngày dùng thử miễn phí — chỉ một lần cho mỗi tài khoản. Huỷ bất cứ lúc nào trong thời gian dùng thử sẽ không bị tính tiền; nếu đăng ký lại sau này, bạn sẽ bị tính tiền ngay, không có lần dùng thử thứ hai.",
    trialNoteUsed:
      "14 ngày dùng thử miễn phí chỉ có một lần cho mỗi tài khoản và bạn đã dùng rồi, nên gói trả phí mới sẽ tính tiền ngay — huỷ rồi đăng ký lại không bắt đầu lần dùng thử thứ hai.",
    manageBilling: "Quản lý thanh toán",
    yourData: "Dữ liệu của bạn",
    dataBody:
      "Tải bản JSON gồm hồ sơ, nội dung, khách/đồng ý, trạng thái đăng bài/tự động hoá, kết quả tiền và attribution. Xoá tài khoản sẽ xoá dữ liệu ngay và không thể hoàn tác (hash chống lạm dụng trial và hồ sơ thanh toán Stripe có thể được giữ).",
    exportData: "Xuất dữ liệu của tôi (.json)",
    deletePasswordPlaceholder: "Mật khẩu hiện tại (để xoá)",
    deletePasswordAria: "Mật khẩu hiện tại, cần để xoá tài khoản",
    deleting: "Đang xoá…",
    deleteAccount: "Xoá tài khoản của tôi",
    confirmTitle: "Xoá vĩnh viễn tài khoản của bạn?",
    confirmBody:
      "Hồ sơ tiệm và toàn bộ nội dung đã lưu sẽ bị xoá; gói trả phí (nếu có) sẽ được huỷ trước. Không thể hoàn tác.",
    keepAccount: "Giữ tài khoản",
    confirmDelete: "Có, xoá vĩnh viễn",
    demoNote:
      "Đây là không gian demo tạm thời, tự động xoá sau 24 giờ nên không thể xoá tài khoản ở đây. Hãy tạo tài khoản miễn phí để giữ nội dung của tiệm bạn.",
    errors: {
      billingUnavailable: "Thanh toán tạm thời chưa khả dụng.",
      deleteFailed: "Không xoá được tài khoản. Vui lòng thử lại.",
      enterPassword: "Nhập mật khẩu hiện tại để xoá tài khoản.",
    },
  },
};

export function getSettingsDictionary(locale: Locale): SettingsDictionary {
  return locale === "vi" ? vi : en;
}
