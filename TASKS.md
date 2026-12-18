# TASKS — Polisha AI

Cập nhật lần cuối: 18/12/2026.

## P1 — đã xong (cần tái kiểm nếu thay đổi route generate/content)

1. **Rate limit cho `/api/generate/campaign`**: đã thêm burst `gen:${user.id}` (25 request / 5 phút), giống route calendar.
2. **Rate limit cho `PATCH status` và `DELETE /api/content/[id]`**: đã thêm `edit:${user.id}` (120/5min), giống PUT edit.
3. **Atomic usage**: đã thêm `insertContentBatchWithUsage` (BEGIN IMMEDIATE, kiểm limit + insert + increment trong 1 transaction) dùng bởi cả 2 route generate. Test: 6 request thành công (used=6/7) rồi 2 request song song → một request 200, một request 402 `limit_reached`; request thứ 8 tuần tự cũng 402.

## P2 — đã xong

4. **Xoá tài khoản có confirm**: `AccountPanel.handleDelete` đã dùng `window.confirm` ("Delete your account and all saved content? This cannot be undone.") — đã có từ trước, xác nhận bằng đọc code.
5. **Giới hạn request body**: `readJsonObject` (src/lib/http.ts) giờ đọc text và reject nếu > 1.000.000 ký tự (test: body 1.1MB → 400 invalid_request).
6. **Tin cậy IP cho rate limit**: `clientIp` (src/lib/ratelimit.ts) chỉ đọc `X-Forwarded-For`/`X-Real-IP` khi `VERCEL=1` hoặc `TRUST_PROXY=1`; còn lại dùng bucket `local`. Test: không set `TRUST_PROXY` → 30 login request với 30 `X-Forwarded-For` giả khác nhau vẫn chung bucket, request 31 → 429; set `TRUST_PROXY=1` → IP `9.9.9.9` hết lượt (request 31 → 429) nhưng IP `8.8.8.8` vẫn 401 như bình thường.

## P3 — đã xong

7. **Chính sách mật khẩu 12–72 ký tự**: hằng số + `passwordPolicyError` trong `src/lib/password.ts` (dùng chung server/client). Áp dụng cho `POST /api/auth/signup`, `PUT /api/account/password`, `AuthForm`, `PasswordForm`. Test: signup 11 ký tự → 400, 73 ký tự → 400, 12 ký tự → 200; đổi mật khẩu 10 ký tự → 400, 73 ký tự → 400, 12 ký tự → 200; login mật khẩu mới 200, mật khẩu cũ 401; HTML `/signup` có `minLength="12"`, `maxLength="72"`, hint "At least 12 characters".

## P3 — còn lại (tuỳ chọn)

8. Gộp ba component thẻ nội dung (CalendarStudio / CampaignStudio / LibraryView) nếu cần — refactor rủi ro hồi quy cao, chưa làm.

## Đã xong / không cần làm lại

- Nhánh AI qua endpoint không cần key (Kilo Code gateway) — đã test calendar + campaign (`source: "ai"`).
- Nhánh AI qua **Google Gemini** (AI Studio key trong `.env.local`, model `gemini-3.8-flash`) — đã test calendar + campaign trả `source: "ai"`, `notice: null`; nội dung dùng đúng offer/booking link/số điện thoại opt-out. Lưu ý: request đầu tiên có thể chậm > 45s (timeout → fallback template); request sau ~9–11s.
- lint, typecheck, build sạch sau các sửa trên.
- Đã tạo git repo + push lên GitHub (public) ngày 17/12/2026: https://github.com/dnganhkiet1206/polisha — chuyển public theo yêu cầu để xem trực tiếp; không có `.env.local`/DB/secret trong repo.

## Đợt hoàn thiện MVP (18/12/2026)

- Quên mật khẩu: bảng `password_resets`, token hash một lần/60 phút, email Resend (env-gated), đổi xong xóa mọi phiên; trang `/forgot-password`, `/reset-password`.
- Stripe: Checkout + Billing Portal + webhook kiểm chữ ký cập nhật plan/hạ gói khi hủy; cột `stripe_customer_id`, `stripe_subscription_id`; chưa cấu hình khóa thì API trả 503 rõ ràng.
- Deploy/vận hành: `Dockerfile`, `docker-compose.yml` (volume SQLite), `/api/health`, security headers, `output: standalone`.
- Kiểm chứng trong repo: CI GitHub Actions + `scripts/smoke.mjs` (`npm run smoke`, `npm run verify`); ghim ESLint 9 hết cảnh báo peer dependency.
- Tuân thủ: tips SMS/Email/IG DM nhắc opt-in/STOP/unsubscribe ở cả template và prompt AI.
- Còn chờ chủ dự án: khóa AI/Resend/Stripe, VPS + domain, thông tin pháp lý thật, 5–10 tiệm dùng thử (xem `docs/LAUNCH_CHECKLIST.md`).

## Đợt production hardening (18/12/2026)

- Tiền khách: chặn Checkout khi đã có subscription (đổi gói qua Portal, tránh trừ tiền đôi); xóa tài khoản phải nhập mật khẩu + hủy subscription Stripe trước; webhook dedupe theo event id, chống out-of-order, kiểm payment_status.
- Tiền AI: demo chỉ dùng template (không đốt AI), giới hạn demo 20 lượt, khóa 1 generation/user tại một thời điểm, max_tokens, ép HTTPS cho AI_BASE_URL có key, hậu kiểm tuân thủ SMS STOP/email unsubscribe ở server.
- Chống lạm dụng: rate limit thêm cho profile/export/portal/xóa tài khoản/forgot theo email; login cap mật khẩu + dummy hash chống timing; body đọc theo stream có trần byte; XFF lấy theo trusted hops; compose chỉ bind 127.0.0.1.
- Vận hành: CSP + no-store API + tắt X-Powered-By, health tối thiểu (chi tiết cần HEALTH_TOKEN), busy_timeout/index/dọn session hết hạn, script backup VACUUM INTO, Dependabot, CI thêm npm audit.
- UX/trust: bỏ copy dev (.env.local) khỏi UI, bỏ hứa kết quả/số liệu bịa, pricing CTA đúng gói, banner quay lại từ Stripe, checklist onboarding, CTA nâng cấp khi hết lượt, banner demo + CTA tạo tài khoản, skip-link/aria-current/aria-pressed/aria-live, input mobile 16px chống zoom iOS, touch target lớn hơn, contrast đậm hơn, font subset tiếng Việt, OG image, sitemap bỏ /login, /app noindex.
- Còn chờ chủ dự án: khóa AI/Resend/Stripe + test thật, VPS/domain/HTTPS, pháp lý thật, backup offsite theo lịch, tiệm dùng thử.

## Đợt port 18/12/2026 — tính năng đợt 1+2 lên bản clone GitHub (PR #9 đã merge tại `5583416`)

- Đã xong: prompt "giọng người thật" + trí nhớ 12 nội dung kèm feedback; feedback "Would you use this?" (`content_items.feedback`, PATCH, UI 3 loại thẻ, migration DB cũ); AI trả lời Google review an toàn (`kind:"reply"`, `POST /api/generate/reply`, guardrail + template fallback, `/app/reviews`, Library/Overview/Edit/AppShell); campaign `rebook` + luật `review_request`; test `tests/review-reply.test.ts` (guardrail, template, fallback, rebook, migration, counts) + cập nhật pagination test + smoke 22 check.
- Kiểm chứng: `npm run verify` (lint + typecheck + 28 unit test + build + smoke 22/22) — xanh.
- Chưa kiểm: AI thật cho review reply/rebook/trí nhớ (bản clone chưa có khóa); bấm thử UI `/app/reviews` + FeedbackPrompt trên trình duyệt thật (desktop/mobile).
- Còn treo: bộ eval 10–15 case khi đổi prompt/model; phỏng vấn 5–10 chủ tiệm (so sánh Benadep/Zota); i18n tiếng Việt toàn app (chỉ nếu phỏng vấn xác nhận); **chưa commit/push** (chờ duyệt).

## Đợt qua đêm 18/12/2026 (branch `feat/ui-security-polish`, PR #9 — đã merge vào main)

- Đã xong trên branch: Settings anchor/sticky-save, landing pricing/sample, Create tone chips, Library undo-delete, honeypot + disposable email, phân trang content/export cap/health cache, focus trap, pentest 35/35, vá trust-proxy + prompt-injection delimiting, hero `sizes`, lazy EditContentDialog, audit contrast AA + vá placeholder, 9 unit test trong `npm run verify`.
- Còn lại: i18n nền EN/VI cho landing (chưa bật switch).
- Chờ chủ dự án: khóa AI/Resend/Stripe, VPS/domain, pháp lý thật, tiệm dùng thử.
