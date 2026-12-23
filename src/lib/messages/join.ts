import type { Locale } from "../i18n";

// Public client-consent page + owner panel copy. English is the source of
// truth; `vi` must match its shape exactly.
const en = {
  page: {
    title: (salon: string) => `Join ${salon}`,
    headline: (percent: number) => `Get ${percent}% off your first visit`,
    sub: (salon: string) =>
      `Leave your phone or email and ${salon} will send your welcome offer, plus occasional openings and specials.`,
    name: "Your name (optional)",
    phone: "Mobile phone",
    phonePlaceholder: "(555) 123-4567",
    email: "Email",
    emailPlaceholder: "you@example.com",
    or: "or",
    consentSms: (salon: string) =>
      `Yes, text me marketing offers and openings from ${salon}. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.`,
    consentEmail: (salon: string) =>
      `Yes, email me marketing offers and openings from ${salon}. Every email includes an unsubscribe link. Consent is not a condition of purchase.`,
    pendingSmsNote:
      "Almost there — your code is revealed after you confirm by text once texting is enabled. No marketing texts before that.",
    submit: "Claim my offer",
    submitting: "Sending…",
    needContact: "Enter a valid US mobile number or an email.",
    needConsent: "Please tick the box so we have your permission to message you.",
    failed: "Something went wrong. Please try again.",
    disabled: "This offer is not available right now.",
    successTitle: "You're in!",
    successBody: (percent: number) =>
      `Show this code at your first visit for ${percent}% off:`,
    pendingTitle: "Almost there — check your email",
    pendingBody:
      "We sent a confirmation link. Click it to confirm and reveal your welcome code. No marketing will be sent before you confirm.",
    alreadyTitle: "You're already on the list",
    alreadyBody: "Your welcome code is:",
    privacy:
      "Your contact info goes only to this salon. It is never sold. You can opt out at any time.",
  },
  confirm: {
    title: "Confirm your signup",
    body: "Tap the button to confirm you want offers and openings from this salon.",
    button: "Yes, confirm me",
    doneTitle: "Confirmed!",
    doneBody: (percent: number) => `Show this code at your first visit for ${percent}% off:`,
    invalid: "This link is no longer valid. Please sign up again from the salon's page.",
  },
  unsubscribe: {
    title: "Unsubscribe",
    body: "Tap the button to stop marketing messages from this salon.",
    button: "Unsubscribe me",
    done: "Done — you will no longer receive marketing messages from this salon.",
    invalid: "This link is no longer valid.",
  },
  panel: {
    title: "Collect client consent",
    body: "Share your join link or QR code in posts and at the front desk. Clients who sign up get your first-visit offer and agree to receive your offers — only consented clients can be messaged. Prefer a low-cost perk or a small discount: you absorb the whole discount while techs are paid on the full price.",
    enable: "Join offer on",
    discount: "First-visit discount",
    copyLink: "Copy join link",
    copied: "Copied",
    downloadQr: "Download QR",
    counts: (confirmed: number, pending: number) =>
      `${confirmed} consented · ${pending} awaiting confirmation`,
    saveFailed: "Could not save. Please try again.",
    note: "The discount is your salon's offer — clients never pay anything upfront.",
    marginTitle: "Check your margin before you discount",
    ticket: "Average ticket ($)",
    split: "Tech / owner split",
    floor: "Keep at least",
    floorOfTicket: (pct: number) => `your floor: ${pct}%`,
    clientPays: "Client pays",
    techGets: (techPct: number) => `Tech gets (${techPct}% of full price)`,
    youKeep: "You keep",
    youKeepPct: (pct: number) => `${pct}% of the ticket`,
    youGiveUp: (amount: string) => `You give up ${amount} vs no discount — the whole discount comes out of your share.`,
    beforeCosts: "Before rent, supplies and card fees.",
    danger: (floor: number) =>
      `Below your ${floor}% floor. At this split a deep discount can leave almost nothing for rent and supplies.`,
    caution: (floor: number) =>
      `Close to your ${floor}% floor — thin once rent, supplies and card fees come out.`,
    ok: "Healthy margin at this split.",
    useSafe: (pct: number) => `Use safe ${pct}%`,
    perkInstead: "Or tap a low-cost perk to copy it as your offer:",
    perkCopied: "Copied — paste it as your offer in Settings or Campaigns.",
    maxSafe: (pct: number) => `Max discount keeping your floor: ${pct}%`,
    confirmDanger: (pct: number) => `Save ${pct}% anyway`,
    cancel: "Cancel",
    confirmHint: "This is below your floor. Tap again to save it anyway — your call.",
  },
  badge: {
    confirmed: "Consented",
    pending: "Awaiting confirm",
    opted_out: "Opted out",
    unknown: "No consent",
    noConsentNote: "No marketing consent on file — share your join link so this client can opt in.",
  },
};

const vi: typeof en = {
  page: {
    title: (salon: string) => `Tham gia ${salon}`,
    headline: (percent: number) => `Giảm ${percent}% cho lần đầu ghé tiệm`,
    sub: (salon: string) =>
      `Để lại số điện thoại hoặc email, ${salon} sẽ gửi ưu đãi chào mừng cùng lịch trống và khuyến mãi thỉnh thoảng.`,
    name: "Tên của bạn (không bắt buộc)",
    phone: "Số điện thoại di động",
    phonePlaceholder: "(555) 123-4567",
    email: "Email",
    emailPlaceholder: "ban@example.com",
    or: "hoặc",
    consentSms: (salon: string) =>
      `Đồng ý nhắn tin quảng cáo ưu đãi và lịch trống từ ${salon}. Tần suất tin thay đổi. Có thể phát sinh phí tin nhắn/dữ liệu. Nhắn STOP để ngừng. Đồng ý không phải điều kiện để mua hàng.`,
    consentEmail: (salon: string) =>
      `Đồng ý gửi email quảng cáo ưu đãi và lịch trống từ ${salon}. Mọi email đều có link huỷ đăng ký. Đồng ý không phải điều kiện để mua hàng.`,
    pendingSmsNote:
      "Sắp xong — mã sẽ hiện sau khi bạn xác nhận bằng tin nhắn khi tính năng nhắn tin được bật. Chưa có tin quảng cáo nào trước đó.",
    submit: "Nhận ưu đãi",
    submitting: "Đang gửi…",
    needContact: "Nhập số di động Mỹ hợp lệ hoặc email.",
    needConsent: "Hãy tick vào ô để chúng tôi có sự đồng ý nhắn tin cho bạn.",
    failed: "Có lỗi xảy ra. Vui lòng thử lại.",
    disabled: "Ưu đãi này hiện không khả dụng.",
    successTitle: "Xong rồi!",
    successBody: (percent: number) =>
      `Đưa mã này ở lần ghé đầu tiên để được giảm ${percent}%:`,
    pendingTitle: "Sắp xong — kiểm tra email",
    pendingBody:
      "Chúng tôi đã gửi link xác nhận. Bấm vào link để xác nhận và nhận mã ưu đãi. Chưa xác nhận thì chưa gửi quảng cáo.",
    alreadyTitle: "Bạn đã có trong danh sách",
    alreadyBody: "Mã ưu đãi của bạn:",
    privacy:
      "Thông tin liên hệ chỉ gửi cho tiệm này, không bao giờ bán. Bạn huỷ nhận tin bất cứ lúc nào.",
  },
  confirm: {
    title: "Xác nhận đăng ký",
    body: "Bấm nút để xác nhận bạn muốn nhận ưu đãi và lịch trống từ tiệm này.",
    button: "Đúng, xác nhận tôi",
    doneTitle: "Đã xác nhận!",
    doneBody: (percent: number) => `Đưa mã này ở lần ghé đầu tiên để được giảm ${percent}%:`,
    invalid: "Link này không còn hiệu lực. Vui lòng đăng ký lại từ trang của tiệm.",
  },
  unsubscribe: {
    title: "Huỷ đăng ký",
    body: "Bấm nút để ngừng nhận tin quảng cáo từ tiệm này.",
    button: "Huỷ đăng ký cho tôi",
    done: "Xong — bạn sẽ không còn nhận tin quảng cáo từ tiệm này.",
    invalid: "Link này không còn hiệu lực.",
  },
  panel: {
    title: "Thu thập đồng ý của khách",
    body: "Chia sẻ link hoặc mã QR trong bài đăng và tại quầy. Khách đăng ký nhận ưu đãi lần đầu và đồng ý nhận tin — chỉ khách đã đồng ý mới được nhắn. Ưu tiên perk chi phí thấp hoặc giảm nhỏ: chủ chịu toàn bộ phần giảm, thợ vẫn tính trên giá gốc.",
    enable: "Bật ưu đãi tham gia",
    discount: "Giảm giá lần đầu",
    copyLink: "Copy link tham gia",
    copied: "Đã copy",
    downloadQr: "Tải QR",
    counts: (confirmed: number, pending: number) =>
      `${confirmed} đã đồng ý · ${pending} chờ xác nhận`,
    saveFailed: "Không lưu được. Vui lòng thử lại.",
    note: "Giảm giá là ưu đãi của tiệm — khách không trả tiền trước bất cứ khoản nào.",
    marginTitle: "Tính phần chủ giữ trước khi giảm",
    ticket: "Giá vé trung bình ($)",
    split: "Chia thợ / chủ",
    floor: "Chủ giữ tối thiểu",
    floorOfTicket: (pct: number) => `sàn của bạn: ${pct}%`,
    clientPays: "Khách trả",
    techGets: (techPct: number) => `Thợ nhận (${techPct}% giá gốc)`,
    youKeep: "Chủ còn",
    youKeepPct: (pct: number) => `${pct}% giá vé`,
    youGiveUp: (amount: string) => `Chủ mất ${amount} so với không giảm — toàn bộ phần giảm trừ vào phần chủ.`,
    beforeCosts: "Chưa trừ rent, supplies và phí thẻ.",
    danger: (floor: number) =>
      `Dưới sàn ${floor}% của bạn. Ở tỷ lệ chia này, giảm sâu có thể gần như không còn gì cho rent và supplies.`,
    caution: (floor: number) =>
      `Sát sàn ${floor}% — trừ rent, supplies, phí thẻ nữa là mỏng.`,
    ok: "Phần chủ giữ còn khoẻ ở tỷ lệ chia này.",
    useSafe: (pct: number) => `Dùng mức an toàn ${pct}%`,
    perkInstead: "Hoặc bấm perk chi phí thấp để copy làm offer:",
    perkCopied: "Đã copy — dán làm offer trong Cài đặt hoặc Chiến dịch.",
    maxSafe: (pct: number) => `Giảm tối đa vẫn giữ sàn: ${pct}%`,
    confirmDanger: (pct: number) => `Vẫn lưu ${pct}%`,
    cancel: "Huỷ",
    confirmHint: "Mức này dưới sàn của bạn. Bấm lần nữa để vẫn lưu — quyền của chủ tiệm.",
  },
  badge: {
    confirmed: "Đã đồng ý",
    pending: "Chờ xác nhận",
    opted_out: "Đã huỷ",
    unknown: "Chưa đồng ý",
    noConsentNote: "Chưa có đồng ý nhận quảng cáo — chia sẻ link tham gia để khách tự đăng ký.",
  },
};

export function getJoinDictionary(locale: Locale) {
  return locale === "vi" ? vi : en;
}
