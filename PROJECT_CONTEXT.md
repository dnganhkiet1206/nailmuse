# PROJECT_CONTEXT — Polisha AI

Cập nhật: 23/12/2026 (main `2a7671d`, PR #151; vòng sâu 3 trên branch `feat/security-ux-round3`). Dự án: prototype SaaS **"Polisha AI — AI Marketing Assistant for Nail Salons"** (Mỹ). Mục tiêu: cho chủ tiệm nail tạo nội dung marketing (lịch 1–14 ngày đăng trên Instagram / TikTok / Facebook / Google, chiến dịch SMS / Email / Instagram DM và trả lời Google review an toàn) mà không cần biết marketing. Đây là prototype: chưa có khách trả tiền thật; mọi dữ liệu mẫu (Luxe Nails & Spa, `luxenails.example.com`...) là hư cấu.

## Stack

- Next.js 16.5.2 (App Router, build bằng Turbopack) + React 19 + TypeScript strict + Tailwind CSS 4 (qua `@tailwindcss/turbopack`).
- DB: SQLite bằng module `node:sqlite` (`DatabaseSync`); mặc định file `data/polisha.db` (có thể đổi bằng `NM_DB_PATH`). Có `PRAGMA journal_mode = WAL` và `PRAGMA foreign_keys = ON`; xóa user thì xóa session/profile/content theo cascade.
- AI: `src/lib/ai.ts` gọi API tương thích OpenAI (`POST {AI_BASE_URL}/chat/completions`) với biến `AI_API_KEY` (hoặc `OPENAI_API_KEY`), `AI_BASE_URL` (mặc `https://api.openai.com/v1`), `AI_MODEL` (mặc `gpt-6-luna`). Nếu chưa cấu hình thì dùng template có notice; nếu AI lỗi, trả JSON sai schema hoặc review reply vi phạm guardrail thì tự quay về template và báo notice. Nếu chỉ đặt `AI_BASE_URL` (không có key), request không gửi `Authorization` — dùng được endpoint miễn phí không cần key.
- Auth: mật khẩu 12–72 ký tự băm bằng scrypt có salt (`src/lib/auth.ts`); session token được hash SHA-256 trước khi lưu trong `sessions`; cookie `nm_session` httpOnly, `sameSite=lax`, `secure` khi production.
- Rate limit: in-memory fixed window (`src/lib/ratelimit.ts`) — chỉ đúng trong 1 tiến trình. `clientIp` chỉ đọc `X-Forwarded-For` khi `VERCEL=1` hoặc `TRUST_PROXY=1`; còn lại dùng bucket `local`.
- Thanh toán: Stripe Checkout/Portal/webhook (env-gated, chưa cấu hình khóa thì trả 503 rõ ràng). Quên mật khẩu: Resend (env-gated).

## Cấu trúc chính

```
src/
  app/                    Landing (+ bản tiếng Việt ?lang=vi), /login, /signup, /forgot-password,
                          /reset-password, /privacy, /terms, robots.ts, sitemap.ts, icon.svg,
                          error.tsx, global-error.tsx, not-found.tsx, opengraph-image, manifest
  app/app/                Khu vực sau đăng nhập (layout kiểm tra phiên): Overview, create (Content calendar),
                          campaigns, reviews (Review replies), library, settings; error.tsx, loading.tsx
  app/api/                auth/{signup,login,logout,demo,forgot-password,reset-password},
                          generate/{calendar,campaign,reply}, content/[id] (PATCH status/feedback, PUT, DELETE),
                          profile (PUT), account (DELETE), account/password (PUT), export (GET),
                          billing/{checkout,portal,webhook}, health
  components/             AppShell, AuthForm, DemoButton, CalendarStudio, CampaignStudio, ReviewReplyStudio,
                          FeedbackPrompt, LibraryView, EditContentDialog, SettingsForm, PasswordForm,
                          AccountPanel, LegalShell, CopyButton, icons, useUndoDelete
  lib/                    db.ts (schema + nâng cấp cột + truy vấn), auth.ts, ai.ts (gọi AI + chuẩn hoá JSON
                          + guardrail review reply + nhớ 12 nội dung gần nhất + fallback template),
                          templates.ts (template lịch, campaign, review reply an toàn), demo.ts, ratelimit.ts,
                          dates.ts, options.ts (mục tiêu/platform/kênh/campaign/feedback hợp lệ),
                          plans.ts (gói), format.ts, http.ts, site.ts, session.ts, password.ts, types.ts
docs/                    MARKET_NOTES.md (nghiên cứu đối thủ/thị trường, 16–17/12/2026),
                          LAUNCH_CHECKLIST.md (checklist deploy & kiểm chứng nhu cầu)
tests/                   core, search, time-groups, content-pagination, review-reply (28 test)
scripts/                 smoke.mjs, backup.mjs, contrast-audit.mjs, visual-regression.mjs
```

## API chính

- `POST /api/auth/signup` — email hợp lệ, mật khẩu 12–72 ký tự; tạo tài khoản Free; có honeypot + chặn email dùng một lần; gửi email xác minh nếu cấu hình Resend.
- `POST /api/auth/login` / `logout` / `demo` / `verify-email` / `resend-verification` / `forgot-password` / `reset-password`.
- `POST /api/generate/calendar` — body: goal, platforms (ít nhất 1), days (số nguyên 1–14), startDate (ISO, tùy chọn), notes. Nhớ 12 nội dung gần nhất + feedback.
- `POST /api/generate/campaign` — body: campaignType (7 loại, gồm `rebook`), channel (SMS/Email/Instagram DM), offer, notes.
- `POST /api/generate/reply` — body: rating (số nguyên 1–5), reviewerName (≤60), reviewText (5–1200 ký tự), notes (≤400). Lưu `kind:"reply"`, `goal:"review_reply"`, `channel:"Google"`, `platform:"Google review"`.
- Hạn mức tháng (Free 7, Starter 30, Pro 200, Demo 20) trừ nguyên tử trong 1 transaction (`insertContentBatchWithUsage`); mỗi lần tạo lịch / campaign / review reply = 1 lượt. Khóa 1 generation/user tại một thời điểm; rate limit burst `gen` 25/5 phút/user.
- `/api/content/[id]` — `PATCH` đổi `status` (`new`/`used`) và/hoặc `feedback` (`yes`/`edit`/`no`); `PUT` sửa hook/body/cta (post thêm hashtags/visualIdea/bestTime; campaign thêm title); `DELETE` xoá. Rate limit `edit`.
- `PUT /api/profile`, `PUT /api/account/password`, `DELETE /api/account`, `GET /api/export` (cap 5000 + `contentTotal`/`truncated`).
- `POST /api/billing/checkout`, `POST /api/billing/portal`, `POST /api/billing/webhook`, `GET /api/health` (chi tiết cần `HEALTH_TOKEN`).

Mọi route có quyền (yêu cầu session) và lọc dữ liệu theo `user_id` (user A không thấy/sửa/xoá nội dung của user B).

## Tính năng nội dung (18/12/2026)

1. Prompt AI "giọng chủ tiệm thật": 1 ý, 1 CTA, tối đa 2 emoji, cấm hype/khan hiếm giả/guilt, không bịa giá/khuyến mãi, không chê ngoại hình; nhớ 12 nội dung gần nhất kèm feedback; dữ liệu người dùng đóng gói dạng JSON untrusted (chống prompt injection).
2. Feedback "Would you use this?" trên mỗi thẻ (Yes / Needs big edits / No) lưu vào `content_items.feedback`.
3. Review reply an toàn: guardrail `isSafeReviewReply` chặn đề cập hoàn tiền/giảm giá/quà/credit, xin sửa/xoá/đổi review, đe doạ/kiện tụng, câu quá ngắn/dài; fallback template an toàn; `buildTemplateReviewReply` cho 1–5★.
4. Campaign `rebook` (SMS/Email/IG DM) + luật prompt `review_request` (không ưu đãi đổi review, không lọc chỉ khách vui) + SMS luôn có "Reply STOP to opt out.".
5. UI: `/app/reviews` (form sao, tên khách, review text có đếm ký tự, ghi chú riêng; loading/error/limit; sửa/copy/xoá undo/feedback), Library lọc "Review replies", Overview thẻ & danh sách reply, EditContentDialog nhãn riêng, AppShell thêm mục Reviews (mobile bottom nav 6 mục).

## Giới hạn đã biết (xem README mục "Giới hạn đã biết")

1. Chưa kiểm chứng nhu cầu thị trường: chưa phỏng vấn chủ tiệm nào, chưa có ai trả tiền.
2. SQLite + rate limit 1 tiến trình → phù hợp 1 VPS/Docker; cần Postgres/rate limit dùng chung nếu chạy nhiều instance.
3. Stripe/Resend/AI đã nối code nhưng trong bản clone này chưa có khóa → chưa test vòng thật cho các tính năng AI mới (review reply/rebook/trí nhớ); mới kiểm bằng template/guardrail/unit test/build/smoke.
4. `privacy`/`terms` là bản mẫu tiếng Anh, chưa luật sư rà soát.
5. Giao diện đã song ngữ EN/VI (landing `?lang=vi`; app có nút EN | VI + cookie `polisha_locale`). Bản dịch VI chưa được người bản ngữ rà soát; caption/nội dung AI vẫn tiếng Anh để đăng cho khách Mỹ.
6. Đăng bài trực tiếp đã có code env-gated (Facebook/Instagram/Google, chủ duyệt mới đăng hoặc tự đăng nếu chủ bật riêng) nhưng chưa khóa/app review thật nên chưa đăng thật; SMS/email khách vẫn chủ tự gửi, app chuẩn bị tin theo consent.
7. Xác minh email đã nối code (Resend, cần key thật để test vòng thật); chưa có chính sách hoàn tiền hay bộ eval 15 case (đề xuất khi đổi prompt/model).
8. `docs/MARKET_NOTES.md` mục 1.9–1.10 & 6 được chép lại từ tóm tắt 17/12/2026 (file gốc mất cùng ổ ngoài) — cần xác minh lại khi dùng cho bán hàng.

## Chạy thử

```bash
cd "/Users/danganhkiet/Documents/polisha"
npm ci               # hoặc npm install nếu chưa có node_modules
npm run dev          # http://localhost:3000
npm run verify       # lint + typecheck + unit test + build + smoke
```

Muốn dùng AI thật: tạo `.env.local` với `AI_API_KEY` (và tùy chọn `AI_BASE_URL`, `AI_MODEL`). Không đưa `.env.local` lên mạng.
