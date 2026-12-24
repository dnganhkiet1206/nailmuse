# Loyalty points card

Lý do khách quay lại khi tiệm nào cũng đẹp: thẻ điểm trong điện thoại,
nhân đôi điểm giờ vắng thay giảm giá, và lý do cụ thể để nhắn khách
quá chu kỳ ("còn 2 điểm nữa là tới perk").

## Vòng trọn

1. Chủ bật thẻ điểm trong **Rebook** (1 chạm, mặc định an toàn):
   1 điểm/lần ghé, đủ 8 điểm đổi *free accent nail*, nhân đôi
   **Tue–Thu trước 12h** (chủ chỉnh ngày/giờ được).
2. Khách quét QR join hiện có → đăng ký xong nhận link thẻ
   `/card/[token]`, lưu vào màn hình chính (PWA manifest riêng cho
   từng thẻ, không cần app, không cần tài khoản).
3. Chủ cộng điểm **1 chạm** ngay trên hàng khách trong Rebook;
   nút hiện sẵn số điểm sẽ cộng (kể cả ×2 giờ vắng). Đủ điểm thì
   nút **Đổi perk** trừ đúng ngưỡng.
4. Tin January Rescue / slow-day tự kèm dòng điểm thật của khách
   (chỉ khách đã consent đúng kênh và chưa bị nhắc 7 ngày qua —
   luật consent cũ không đổi). Khách vắng 4+ tuần có lý do quay lại
   cụ thể thay vì giảm giá đại trà.

## Kinh tế perk (marginGuard)

Perk mặc định là perk chi phí thấp. Nếu chủ ghi perk là giảm %/$,
UI hiện số biên thật và server bắt xác nhận riêng
(`margin_confirmation_required`): chủ chịu toàn bộ phần giảm, thợ
vẫn ăn theo giá gốc (chia 5/5, 6/4, 62/38). Perk dạng gift card /
cọc / gói trả trước bị server từ chối — **không lấy tiền khách
trước**, điểm là quà của tiệm, không phải tiền.

## Chống farm / bảo mật

- Chỉ chủ đã đăng nhập cộng/đổi được; khách không tự cộng
  (route không session = 401, khách của chủ khác = 404).
- Ledger `loyalty_events` append-only (trigger chặn UPDATE; sửa sai
  bằng event mới). Số dư = SUM ledger, đổi điểm kiểm tra + trừ trong
  cùng transaction nên không bao giờ âm.
- Idempotency theo `eventKey` mỗi chạm (giữ key khi mất response để
  retry không cộng/đổi đôi) + trần 1 lần cộng/khách/ngày địa phương.
- Token thẻ 192-bit ngẫu nhiên, DB chỉ lưu SHA-256 hash; token thô
  không nằm trong DB/export/CSV. Join chỉ cấp thẻ cho khách mới,
  không bao giờ lộ lại link của khách cũ cho người lạ biết số điện
  thoại/email; xác nhận email thì xoay token sang hộp thư đã xác
  thực, link cũ chết. Chủ bấm "Link thẻ mới" để xoay bất cứ lúc nào.
- Rate limit ở mọi route loyalty/opt-in.

## Push & vị trí — trạng thái thật

**Chưa bật.** Chưa có VAPID/provider nên không có push subscription
nào được lưu và không thông báo đẩy nào được gửi; vị trí khách
**không** được thu thập hay theo dõi. Thẻ điểm có hai ô opt-in riêng
(push / perk khi ở gần tiệm), mặc định không tick, ghi vào consent
ledger (`customer_push`, `customer_location` — tách miền, không suy
ra consent SMS/email) kèm ghi chú `interest_only_*`. UI nói rõ điều
này cho khách và chủ; không hứa push miễn phí. Khi có provider thật:
xin quyền Notification trên thẻ đã lưu màn hình chính, lưu
subscription gắn client, chỉ gửi cho người đã opt-in, và vị trí chỉ
dùng khi khách cấp quyền hệ điều hành tại thời điểm đó — không theo
dõi ngầm.

## Dữ liệu

- `profiles`: `loyalty_enabled`, `loyalty_points_per_visit`,
  `loyalty_reward_threshold`, `loyalty_reward_perk`,
  `loyalty_double_days`, `loyalty_double_until_hour`.
- `clients.loyalty_card_token_hash` (hash, không bao giờ export).
- `loyalty_events`: kind earn/redeem, points ±, balance_after,
  event_key, source, local_date — có trong export của chủ.
- Tắt loyalty thì ngừng cộng mới nhưng điểm đã có vẫn đổi được.

## Khách lần đầu → khách quen (24/12/2026)

Bài học từ reel loyalty của mimocards_ (đọc qua Instagram connector,
không sao chép chữ/hình/brand): khách lần đầu ưng tiệm nhưng ~3 tuần
sau, khi móng dài ra, họ đặt tiệm xuất hiện trước trên feed. Polisha
đóng vòng này bằng dữ liệu thật của chính tiệm:

- Thẻ điểm hiện **dấu tiến độ** (mỗi lần ghé một dấu, như thẻ giấy)
  và nói "còn X lần ghé nữa tới perk" thay vì chỉ đếm điểm.
- Khách đúng **1 dấu** được nhận diện là khách lần đầu từ sổ điểm
  (không đoán từ ngày tạo hồ sơ). Tới cửa sổ refill theo chu kỳ dịch
  vụ (3 ngày trước kỳ tới 14 ngày quá kỳ), họ tự xếp vào hàng đợi
  **Khách lần đầu → khách quen** đầu trang Nhắc lại.
- Tin nhắc refill soạn sẵn một chạm sao chép: cảm ơn lần đầu, dấu
  đầu tiên + số lần ghé còn thiếu tới perk, 2 giờ trống thật chủ tự
  nhập, STOP/huỷ đăng ký. Chỉ khách đã đồng ý đúng kênh và chưa nhắc
  7 ngày; chủ tự gửi, không gửi tự động, không giảm giá bịa.
- "Đã đặt lịch lần hai" ghi `first_visit_return` vào báo cáo tiền
  (nằm trong khách quay lại, không cộng đôi, bấm đúp không ghi thêm).

## Hiệu ứng giao diện thẻ điểm (reel 4 skill website, 24/12/2026)

Reel của tienlamseoai nhắc 4 thư viện hiệu ứng: React Three Fiber
(3D), Liquid Glass JS (kính mờ), Shader Gradient (nền màu thở),
Liquid Logo (logo kim loại lỏng). Không cài thư viện nặng (three.js
~600KB phá chuẩn nhẹ/60fps của Polisha, nguồn lạ không kiểm chứng):
áp nguyên tắc bằng CSS thuần, 0 dependency mới — thẻ điểm kính lỏng
(backdrop blur + viền specular), aura gradient thở transform-only,
ánh kim loại lỏng quét tên tiệm, thẻ nghiêng 3D theo con trỏ tối đa
~6 độ. Tất cả tắt dưới `prefers-reduced-motion`, chữ giữ tương phản
đo máy, VoiceOver đọc dấu tiến độ bằng một nhãn duy nhất.
