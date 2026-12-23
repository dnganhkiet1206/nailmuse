import type { Locale } from "../i18n";

const en = {
  title: "Direct publishing",
  body: "Connect your salon accounts once — only with your permission. By default we email you before each post and publish only after you approve; auto-posting without asking is a separate switch you control.",
  notConfigured:
    "Direct publishing is not switched on yet for this workspace. Copy-and-post still works as before; connecting opens once the salon accounts integration is configured.",
  connectMeta: "Connect Facebook & Instagram",
  connectGoogle: "Connect Google Business Profile",
  connected: "Connected",
  disconnect: "Disconnect",
  disconnecting: "Disconnecting…",
  demoNote:
    "Demo workspaces cannot connect real accounts. Create a free account to connect your salon.",
  channels: {
    facebook_page: "Facebook Page",
    instagram: "Instagram",
    google_business: "Google Business Profile",
  } as Record<string, string>,
  queueTitle: "Publishing queue",
  queueEmpty: "No posts waiting. Use “Post” on any saved item to add one here.",
  approve: "Approve & post",
  approveScheduled: "Approve & schedule",
  cancel: "Cancel",
  retry: "Approve & retry",
  reconcileHint: "The connection dropped mid-post, so we cannot tell if it went live. Check the channel first — then tell us what you saw. We never re-post on our own.",
  reconcileLive: "I see it — mark posted",
  reconcileMissing: "Not there — post again",
  status: {
    pending_approval: "Waiting for your approval",
    approved: "Approved — scheduled",
    publishing: "Posting…",
    published: "Posted",
    failed: "Failed",
    uncertain: "Check channel — may already be posted",
    cancelled: "Cancelled",
  } as Record<string, string>,
  scheduledFor: (when: string) => `Scheduled: ${when}`,
  retryAt: (when: string, attempts: number) => `Retry ${attempts} scheduled: ${when}`,
  confirmDisconnect: "Disconnect this account? Queued posts for it will be removed.",
  postedAt: (when: string) => `Posted: ${when}`,
  connectResult: {
    ok: "Account connected. You can now approve posts to publish directly.",
    select:
      "Almost there — pick exactly which channels Polisha may post to below. Nothing is connected until you confirm.",
    not_configured:
      "That connection is not configured yet — no account was connected.",
    demo: "Demo workspaces cannot connect real accounts.",
    state_mismatch: "That connection link expired. Please try connecting again.",
    no_accounts:
      "No Page or location you manage was found on that account.",
    auth_expired: "The provider did not grant access. Please try again.",
    rate_limited: "Too many attempts. Wait a few minutes and try again.",
    invalid: "Unknown connection.",
    failed: "Connecting failed. Please try again.",
  } as Record<string, string>,
  dialog: {
    post: "Post",
    title: "Post this for me",
    body: "Pick exactly where it goes and when. Nothing publishes until you approve — here, or by email from the queue.",
    account: "Post to",
    noAccounts:
      "No connected accounts yet. Connect Facebook, Instagram or Google in Settings first — or keep copy-and-posting as before.",
    goSettings: "Connect in Settings",
    when: "When",
    now: "As soon as I approve",
    schedule: "Schedule for…",
    mediaUrl: "…or a photo URL (https)",
    uploadPhoto: "Upload a photo from this phone — JPG, PNG, WebP or iPhone HEIC (required for Instagram)",
    photoReady: "Photo ready ✓",
    uploading: "Uploading…",
    mediaPlaceholder: "https://…/photo.jpg",
    preview: "Preview",
    sendToQueue: "Queue + email me to approve",
    sending: "Sending…",
    queued:
      "Added to your queue. By default we email you to approve before posting — no reply, no post. You can also approve it in Settings.",
    chooseAccount: "Choose a channel first — nothing posts to a channel you did not pick.",
    emailApprovalNote:
      "Default: we email you to approve before posting. “Approve & post now” is your approval right here; queueing sends the approval email instead.",
    uncertain:
      "The connection dropped while posting, so this may already be live. Check the channel first, then reconcile in the queue — do not post it again blindly.",
    close: "Close",
    failed: "Could not queue this post. Please try again.",
  },
};

export type PublishingDictionary = typeof en;

const vi: PublishingDictionary = {
  title: "Đăng bài trực tiếp",
  body: "Kết nối tài khoản tiệm một lần — chỉ khi bạn đồng ý cấp quyền. Mặc định web gửi email xác nhận trước giờ đăng, bạn duyệt mới đăng; tự đăng không cần hỏi là lựa chọn riêng do bạn bật.",
  notConfigured:
    "Đăng bài trực tiếp chưa được bật cho không gian này. Cách sao chép rồi tự đăng vẫn dùng như trước; kết nối sẽ mở khi tích hợp tài khoản tiệm được cấu hình xong.",
  connectMeta: "Kết nối Facebook & Instagram",
  connectGoogle: "Kết nối Google Business Profile",
  connected: "Đã kết nối",
  disconnect: "Ngắt kết nối",
  disconnecting: "Đang ngắt…",
  demoNote:
    "Không gian demo không kết nối được tài khoản thật. Hãy tạo tài khoản miễn phí để kết nối tiệm của bạn.",
  channels: {
    facebook_page: "Trang Facebook",
    instagram: "Instagram",
    google_business: "Google Business Profile",
  },
  queueTitle: "Hàng đợi đăng bài",
  queueEmpty: "Chưa có bài nào chờ. Bấm “Đăng” ở nội dung đã lưu để thêm vào đây.",
  approve: "Duyệt & đăng",
  approveScheduled: "Duyệt & hẹn giờ",
  cancel: "Huỷ",
  retry: "Duyệt & thử lại",
  reconcileHint: "Kết nối bị đứt giữa lúc đăng nên chưa rõ bài đã lên chưa. Hãy kiểm tra kênh trước rồi cho biết bạn thấy gì. Polisha không tự đăng lại.",
  reconcileLive: "Đã thấy bài — chốt đã đăng",
  reconcileMissing: "Chưa thấy — đăng lại",
  status: {
    pending_approval: "Chờ bạn duyệt",
    approved: "Đã duyệt — đã hẹn giờ",
    publishing: "Đang đăng…",
    published: "Đã đăng",
    failed: "Đăng lỗi",
    uncertain: "Kiểm tra kênh — có thể đã đăng",
    cancelled: "Đã huỷ",
  },
  scheduledFor: (when: string) => `Hẹn đăng: ${when}`,
  retryAt: (when: string, attempts: number) => `Thử lại lần ${attempts} lúc: ${when}`,
  confirmDisconnect: "Ngắt kết nối tài khoản này? Bài đang chờ của tài khoản sẽ bị xoá.",
  postedAt: (when: string) => `Đã đăng: ${when}`,
  connectResult: {
    ok: "Đã kết nối tài khoản. Giờ bạn có thể duyệt bài để đăng trực tiếp.",
    select:
      "Sắp xong — chọn đúng kênh Polisha được đăng ở dưới. Chưa xác nhận thì chưa kênh nào được kết nối.",
    not_configured: "Kết nối đó chưa được cấu hình — chưa có tài khoản nào được kết nối.",
    demo: "Không gian demo không kết nối được tài khoản thật.",
    state_mismatch: "Liên kết kết nối đã hết hạn. Vui lòng kết nối lại.",
    no_accounts: "Không tìm thấy Trang hoặc địa điểm nào bạn quản lý trên tài khoản đó.",
    auth_expired: "Nhà cung cấp chưa cấp quyền. Vui lòng thử lại.",
    rate_limited: "Thử quá nhiều lần. Đợi vài phút rồi thử lại.",
    invalid: "Kết nối không xác định.",
    failed: "Kết nối thất bại. Vui lòng thử lại.",
  },
  dialog: {
    post: "Đăng",
    title: "Đăng bài này giúp tôi",
    body: "Chọn đúng nơi đăng và thời gian. Chưa đăng gì cho tới khi bạn duyệt — ngay tại đây, hoặc qua email từ hàng đợi.",
    account: "Đăng lên",
    noAccounts:
      "Chưa có tài khoản nào được kết nối. Hãy kết nối Facebook, Instagram hoặc Google trong Cài đặt trước — hoặc tiếp tục sao chép rồi tự đăng như trước.",
    goSettings: "Kết nối trong Cài đặt",
    when: "Thời gian",
    now: "Ngay khi tôi duyệt",
    schedule: "Hẹn giờ…",
    mediaUrl: "…hoặc link ảnh (https)",
    uploadPhoto: "Tải ảnh từ điện thoại này — JPG, PNG, WebP hoặc HEIC của iPhone (bắt buộc cho Instagram)",
    photoReady: "Ảnh đã sẵn sàng ✓",
    uploading: "Đang tải…",
    mediaPlaceholder: "https://…/photo.jpg",
    preview: "Xem trước",
    sendToQueue: "Vào hàng đợi + gửi email duyệt",
    sending: "Đang gửi…",
    queued:
      "Đã thêm vào hàng đợi. Mặc định web gửi email để bạn duyệt trước khi đăng — không phản hồi thì không đăng. Bạn cũng có thể duyệt trong Cài đặt.",
    chooseAccount: "Hãy chọn kênh trước — bài không đăng lên kênh bạn chưa chọn.",
    emailApprovalNote:
      "Mặc định: web gửi email để bạn duyệt trước khi đăng. “Duyệt & đăng ngay” là bạn duyệt ngay tại đây; gửi vào hàng đợi thì web gửi email duyệt thay thế.",
    uncertain:
      "Kết nối bị đứt giữa lúc đăng nên bài có thể đã lên rồi. Hãy kiểm tra kênh trước rồi đối soát trong hàng đợi — đừng đăng lại mù quáng.",
    close: "Đóng",
    failed: "Chưa gửi được bài này. Vui lòng thử lại.",
  },
};

export function getPublishingDictionary(locale: Locale): PublishingDictionary {
  return locale === "vi" ? vi : en;
}
