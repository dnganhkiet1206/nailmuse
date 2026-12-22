# PUBLISHING — Đăng bài trực tiếp khi chủ tiệm cấp quyền

Hướng Kiệt chốt 21/12/2026: thay vì chủ tiệm copy bài rồi tự đăng, AI hỗ trợ
đăng trực tiếp **nếu chủ tiệm cấp quyền**. Nguyên tắc an toàn không đổi:

- AI soạn bài, **chủ tiệm duyệt mới đăng** (mặc định). Tạo job không đăng gì;
  chỉ nút "Duyệt & đăng / Duyệt & hẹn giờ" trong hàng đợi mới kích hoạt.
- Không tự cấp quyền thay chủ tiệm: kết nối chỉ qua OAuth chính thức của
  Meta/Google, chủ tiệm tự đăng nhập và đồng ý trên trang của họ.
- Ngắt kết nối một chạm trong Settings: thu hồi ở nhà cung cấp (best effort)
  rồi xoá token khỏi DB.
- Token mã hoá at-rest (AES-256-GCM), không bao giờ trả về client hay ghi log.
- Giữ nguyên tắc không lấy tiền khách tiệm trước: tính năng này chỉ đăng bài,
  không cọc/gói trả trước/gift card.

## Trạng thái trong code (chưa deploy, chưa khóa thật)

- Bảng `connected_accounts` (provider meta/google, kênh facebook_page /
  instagram / google_business, external id, tên hiển thị, token mã hoá,
  scopes, trạng thái) và `publish_jobs` (nội dung, kênh, lịch, trạng thái
  chờ duyệt/đã duyệt/đang đăng/đã đăng/lỗi/đã huỷ, id bài đăng).
- OAuth start/callback: `/api/publish/connect/{meta,google}/start|callback`,
  state ký HMAC + cookie httpOnly chống CSRF, gắn với tài khoản chủ tiệm,
  hết hạn 10 phút. Scope tối thiểu đăng bài (Meta: `pages_show_list`,
  `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`,
  `instagram_content_publish`; Google: `business.manage`).
- Env-gated: chưa có client id/secret + khóa mã hoá thì Settings báo rõ
  "chưa bật", nút kết nối không hiện, copy-and-post vẫn chạy như trước.
- Adapter thật theo API chính thức: Meta Graph (Page feed; Instagram
  container → media_publish, bắt buộc ảnh https công khai), Google Business
  Profile localPosts (refresh token tự làm mới access token). Đã test bằng
  mock trong `tests/publishing.test.ts`.
- Hàng đợi: job đã duyệt tới giờ đăng qua cron runner mỗi phút (endpoint nội
  bộ `/api/internal/publish-cron`, bảo vệ bằng `PUBLISH_CRON_SECRET`) và cả
  khi chủ tiệm mở Settings. Claim nguyên tử chống đăng trùng; lỗi tạm thời
  (mạng/provider) tự thử lại backoff 1→5→15→60 phút, tối đa 5 lần, lỗi
  quyền/cấu hình thì dừng và hiện rõ để chủ tiệm kết nối lại. Job kẹt ở
  trạng thái đang đăng quá 15 phút được trả về hàng đợi.
- Ảnh Instagram: chủ tiệm tải ảnh thẳng từ điện thoại trong dialog đăng
  (JPG/PNG/WebP, tối đa 8 MB, kiểm tra magic bytes). Ảnh lưu trong DB, Meta
  fetch qua URL công khai có chữ ký HMAC hết hạn 2 giờ, xoá ngay sau khi
  đăng thành công, tự dọn sau 7 ngày nếu không dùng.
- Tài khoản demo/guest không kết nối được tài khoản thật.
- **Tự sinh lịch tuần mới**: khi chủ tiệm đã bật tự động hoá + đồng ý cấp
  quyền (`consentAt`) + còn kênh đã chọn đang kết nối, cron publish gọi thêm
  bước sinh tuần (`src/lib/autoWeekly.ts`, dùng chung `generateCalendar`):
  mỗi 7 ngày một đợt 7 bài bắt đầu từ ngày mai theo múi giờ tiệm, claim
  nguyên tử theo tuần nên cron chạy mỗi phút cũng không sinh/xếp trùng.
  Tôn trọng quota gói như sinh tay (cùng bộ đếm usage, hết lượt thì trạng
  thái `quota_reached` hiện trong Settings, không sinh). Bài sinh ra vào
  hàng đợi `pending_approval` + email tóm tắt, rồi email xác nhận trước giờ
  đăng như thường lệ; chỉ khi chủ bật riêng "tự đăng không cần hỏi"
  (`autoApprove`) bài mới vào thẳng `approved`.
- **Chọn kênh/Page/chi nhánh**: Settings → Tự động hoá có checkbox từng kênh
  đã kết nối (Page Facebook, Instagram, từng địa điểm Google) làm kênh mặc
  định (`default_account_ids`, rỗng = tất cả kênh đã kết nối). Lựa chọn lưu
  trên server, dùng cho cả tuần tự sinh lẫn nút "Xếp lịch cả tuần" (nút này
  gửi kèm `accountIds` hiện chọn, server kiểm tra kênh thuộc đúng chủ tiệm).
- **Instagram tự xếp khi có ảnh**: ảnh chủ tiệm tải vào thư viện media
  (Settings → Tự động hoá → "Thêm ảnh cho Instagram", hoặc ảnh tải trong
  dialog đăng chưa dùng) được gắn tự động, mỗi bài một ảnh, hạn ảnh kéo dài
  qua giờ đăng. Thiếu ảnh thì Instagram bị bỏ qua và số bài bỏ qua hiện rõ
  trong Settings + email tóm tắt tuần + kết quả xếp lịch — không lỗi lặng.
  Nếu chỉ chọn Instagram mà thư viện trống, hệ thống chờ ảnh
  (`instagram_needs_photo`) thay vì tốn lượt sinh bài.

## Biến môi trường cần khi deploy

```bash
# Khóa mã hoá token: 32 byte base64 (openssl rand -base64 32) hoặc hex 64 ký tự.
# Đổi khóa này = token cũ không giải mã được, chủ tiệm phải kết nối lại.
PUBLISHING_TOKEN_KEY=
META_APP_ID=
META_APP_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=https://your-domain.com
# Secret cho cron runner đăng bài hẹn giờ (openssl rand -hex 32).
PUBLISH_CRON_SECRET=
```

## Cron trên VPS (mỗi phút)

```bash
# crontab -e — thay domain + secret; secret để trong file env của app,
# không ghi thẳng vào crontab nếu máy dùng chung.
* * * * * curl -fsS -X POST -H "Authorization: Bearer $PUBLISH_CRON_SECRET" https://your-domain.com/api/internal/publish-cron >/dev/null
```

Chưa đặt `PUBLISH_CRON_SECRET` thì endpoint trả 503 (tắt), bài hẹn giờ vẫn
đăng khi chủ tiệm mở Settings.

Redirect URI đăng ký với nhà cung cấp:

- Meta: `https://your-domain.com/api/publish/connect/meta/callback`
- Google: `https://your-domain.com/api/publish/connect/google/callback`

## Việc chờ khóa thật / app review (ngoài code)

1. **Meta**: tạo app tại developers.facebook.com, thêm Facebook Login +
   Instagram Graph API, khai redirect URI, xin App Review cho
   `pages_manage_posts` và `instagram_content_publish` (cần video demo luồng
   duyệt bài, Privacy Policy/Terms thật, xác minh doanh nghiệp). Trước khi
   được duyệt, chỉ tài khoản test/role trong app kết nối được.
2. **Google**: tạo OAuth client trong Google Cloud, bật Business Profile APIs,
   xin quota/access cho My Business Account Management + Business Information
   + Google My Business API (localPosts), qua OAuth consent screen review cho
   scope `business.manage` (scope nhạy cảm, cần video demo + domain verified).
3. Điền env ở trên trên VPS, deploy HTTPS, rồi test thật với Page/IG/GBP của
   tiệm Kiệt trước: kết nối → tạo job → duyệt → bài lên đúng kênh → ngắt
   kết nối → kiểm tra token đã bị thu hồi.
4. Bật cron trên VPS (xem mục dưới) và cảnh báo khi job failed nhiều lần.

## Luồng người dùng

1. Settings → Đăng bài trực tiếp → Kết nối Facebook & Instagram / Google.
2. Library → nút "Đăng" ở bài đã lưu → chọn kênh + giờ (ngay khi duyệt hoặc
   hẹn giờ) → Gửi vào hàng đợi duyệt.
3. Settings → Hàng đợi đăng bài → "Duyệt & đăng" (hoặc duyệt & hẹn giờ).
   Bài hẹn giờ tự đăng khi tới giờ; lỗi hiện rõ lý do, duyệt lại để thử lại.


## P0c hardening (22/12/2026, trong code, chưa deploy)

- **Lease + fencing**: claim job là một UPDATE nguyên tử (đến hạn + trần
  attempts + lease 5 phút + attempts++). Mọi ghi của runner CAS theo
  `lease_token`; runner mất lease không ghi đè được. Lease hết hạn →
  job `uncertain` + xoá lease, không đăng lại mù.
- **Instagram resume**: `provider_creation_id` + `publish_phase`
  (`container_created`/`publish_requested`) lưu trước khi poll/gửi
  `media_publish`. Crash sau container → resume đúng container đó;
  `publish_requested` chỉ đối chiếu `status_code=PUBLISHED`, không gọi
  lại `media_publish`. Thiếu `status_code` không còn mặc định FINISHED.
  Poll có heartbeat gia hạn lease. Lỗi phân loại
  rejected/retryable/uncertain theo stage.
- **Chọn kênh sau OAuth**: kênh mới ở `pending_selection` (checkbox
  không tick sẵn, hết hạn 30 phút); chỉ kênh chủ tiệm xác nhận mới
  `connected`, kênh không chọn/huỷ/hết hạn bị xoá token. Mỗi lần OAuth
  là một `grant_id`; ngắt một kênh chỉ thu hồi token khi đó là kênh
  cuối dùng token (so bằng HMAC `token_fp`), có nút ngắt toàn bộ grant;
  đang publishing thì ngắt bị 409.
- **Consent ledger** `consent_events` append-only, tách miền
  `owner_connect` / `owner_scheduled` / `owner_autonomous` /
  `customer_email` / `customer_sms`; server ép consent riêng từng miền
  (consent cũ chỉ tính cho scheduled). Khách join ghi sự kiện + timestamp
  riêng từng kênh, unsubscribe theo kênh bằng hash token.
- **Stripe**: `checkout_reservations` một active/user, claim
  `BEGIN IMMEDIATE` trước khi gọi Stripe, `expires_at` cho session,
  idempotency key = reservation id, outcome uncertain giữ chỗ. Webhook
  một transaction dedup+identity+apply; identity cứng theo reservation
  và subscription hiện tại; price lạ giữ nguyên plan. Xoá tài khoản
  expire session đang mở. Đăng ký thêm `checkout.session.expired`.
