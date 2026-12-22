# LAUNCH_CHECKLIST — Đưa Polisha AI ra dùng thử thật

Cập nhật: 18/12/2026. Mục tiêu: một URL thật để 5–10 tiệm nail dùng thử và
đo xem họ có dùng lại + sẵn sàng trả $19 hay không. Không cần hoàn hảo;
cần đo được.

Trạng thái code: PR #9 (`feat/ui-security-polish`) đã merge vào `main`
(`5583416`). Đợt 18/12/2026 đã port thêm review reply an toàn, campaign
`rebook`, feedback "Would you use this?" và trí nhớ 12 nội dung — **chưa
commit/push**, mới kiểm bằng template/unit test/build/smoke (chưa có khóa
AI để test model thật trong bản clone này; xem `CURRENT_STATUS.md`).

## 1. Deploy (VPS + Docker, ~30–60 phút)

- [ ] VPS nhỏ (1–2 GB RAM) + domain trỏ về VPS.
- [ ] Reverse proxy HTTPS (Caddy là nhanh nhất: tự cấp chứng chỉ).
- [ ] Trên VPS: `git clone` repo, tạo `.env` cạnh `docker-compose.yml` với
      `NEXT_PUBLIC_APP_URL=https://<domain>`, `TRUST_PROXY=1` (khi đứng sau
      Caddy/Nginx có ghi đè `X-Forwarded-For`).
- [ ] `docker compose up -d --build`, mở `https://<domain>/api/health`
      phải trả `ok: true`.
- [ ] Sao lưu: cron copy volume `polisha-data` (file SQLite) mỗi ngày ra
      nơi khác; thử khôi phục một lần.

## 2. AI thật

- [ ] Điền `AI_API_KEY` (+ `AI_BASE_URL`, `AI_MODEL` nếu dùng provider khác
      OpenAI). Kiểm tra `/api/health` báo `ai: "configured"`.
- [ ] Tạo thử 1 lịch 7 ngày + 1 campaign SMS bằng tài khoản thật; đọc kỹ
      chất lượng tiếng Anh, giá/khuyến mãi có bịa không.
- [ ] Test riêng tính năng mới với AI thật (chưa test được khi chưa có
      khóa): 1 campaign `rebook` (SMS/Email/IG DM), 1 review reply 5★ và
      1 review reply 1–2★ (thử cả review có câu đòi hoàn tiền/gift card —
      reply phải không hứa hẹn gì, nếu AI vi phạm app tự về template an
      toàn kèm notice); tạo 2 lượt liên tiếp xem có lặp hook cũ không;
      bấm thử "Would you use this?" (Yes / Needs big edits / No) và mở
      `/app/reviews` trên cả điện thoại.
- [ ] Đặt hạn mức chi tiêu (spending limit) ở provider AI để tránh hóa đơn
      bất ngờ; Free 7 lượt/tháng là van an toàn phía app.

## 3. Email quên mật khẩu (Resend)

- [ ] Tạo tài khoản Resend, xác thực domain gửi (SPF/DKIM theo hướng dẫn).
- [ ] Điền `RESEND_API_KEY`, `EMAIL_FROM="Polisha AI <hello@<domain>>"`.
- [ ] Test trọn vòng: quên mật khẩu → nhận email → đặt lại → đăng nhập
      mật khẩu mới; mật khẩu cũ và phiên cũ phải bị đăng xuất.

## 4. Stripe (test trước, live sau)

- [ ] Tạo 2 Product/Price recurring: Starter $19/tháng, Pro $39/tháng.
- [ ] Điền `STRIPE_SECRET_KEY`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO`.
- [ ] Tạo webhook endpoint `https://<domain>/api/billing/webhook`, chọn
      sự kiện `checkout.session.completed`, `checkout.session.expired`,
      `customer.subscription.updated`, `customer.subscription.deleted`;
      điền `STRIPE_WEBHOOK_SECRET`.
- [ ] Bật Billing Portal trong Stripe Dashboard (đổi gói/hủy/cập nhật thẻ).
- [ ] Test bằng thẻ test `4242 4242 4242 4242`: nâng cấp Starter → plan
      trong Settings đổi thành Starter; hủy trong Portal → hết kỳ plan về
      Free. Chỉ chuyển live key khi vòng test xanh.

## 5. Pháp lý & tin cậy

- [ ] Điền `LEGAL_BUSINESS_NAME` / `LEGAL_CONTACT_EMAIL` /
      `LEGAL_MAILING_ADDRESS` vào env deploy để `/privacy`, `/terms` hết
      placeholder “sẽ cập nhật trước khi mở bán”, nhờ luật sư rà soát
      trước khi thu tiền thật. Chi tiết: `docs/LEGAL_CHECKLIST.md`.
- [ ] Trang chủ không hứa kết quả ("fully booked") như cam kết; giữ giọng
      "giúp viết nội dung", không hứa doanh thu.
- [ ] Kiểm tra campaign SMS/Email có nhắc tuân thủ (opt-in, STOP,
      unsubscribe) — đã có sẵn trong tips; đừng gỡ.

## 6. Kiểm chứng nhu cầu (phần quan trọng nhất)

- [ ] Mời 5–10 chủ tiệm thật (ưu tiên tiệm gốc Việt nếu đó là giả thuyết
      phân biệt), cho dùng Free, ngồi xem họ tạo lịch đầu tiên.
- [ ] Ghi lại: họ có tự quay lại tuần 2 không? Copy nguyên văn hay sửa
      nhiều? Thiếu gì nhất? Hỏi thẳng: "$19/tháng thì sao?"
- [ ] Xem dữ liệu "Would you use this?" trong DB (`content_items.feedback`:
      `yes`/`edit`/`no`) để biết tỷ lệ chấp nhận; và thử cùng họ 1 review
      reply thật (không dùng review chứa thông tin cá nhân) xem có dám đăng
      không.
- [ ] Chỉ xây thêm tính năng sau khi có tín hiệu dùng lại/trả tiền.
      Câu hỏi phỏng vấn: `docs/MARKET_NOTES.md` mục 4.

## Chưa làm (cố ý)

- Xác thực email khi đăng ký, đăng nhập mạng xã hội.
- Tự đăng bài / tự gửi SMS-Email (rủi ro tuân thủ TCPA/CAN-SPAM, cần duyệt
  trước khi gửi).
- Nhiều instance / Postgres / rate limit dùng chung (chỉ cần khi vượt
  khả năng 1 VPS).
