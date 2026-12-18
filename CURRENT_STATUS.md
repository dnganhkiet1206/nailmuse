# CURRENT_STATUS — Trạng thái NailMuse

Cập nhật lần cuối: 18/12/2026.

## Tình trạng hiện tại

MVP đã qua đợt production hardening (bảo mật tiền/AI, webhook idempotent, CSP, backup script, UX/trust) — sẵn sàng đưa tiệm thật dùng thử, còn thiếu khóa dịch vụ + deploy: thanh toán Stripe (Checkout/Portal/webhook kiểm chữ ký), quên mật khẩu qua email Resend, Docker + health check + security headers, CI + smoke test trong repo, checklist ra mắt ở `docs/LAUNCH_CHECKLIST.md`. Các mục này chạy ở chế độ "chưa cấu hình" một cách trung thực khi thiếu khóa. Nền prototype trước đó: landing + bảng giá + FAQ, đăng ký/đăng nhập/demo workspace riêng, tạo lịch nội dung 1–14 ngày (có ngày bắt đầu), tạo chiến dịch SMS/Email/Instagram DM, thư viện nội dung, sửa nội dung sau khi tạo, hồ sơ tiệm, đổi mật khẩu, xuất/xoá dữ liệu, trang pháp lý mẫu, robots/sitemap, trang lỗi thân thiện, rate limit cơ bản, DB tự nâng cấp cho DB cũ.

Kiến trúc: Next.js 16.5.2 (App Router, Turbopack) + React 19 + TypeScript strict + Tailwind CSS 4; SQLite qua `node:sqlite`; auth scrypt + session cookie httpOnly; AI OpenAI-compatible với fallback template.

## Đã kiểm chứng (bằng chứng gần nhất)

| Hạng mục | Kết quả |
|---|---|
| `npm run lint` | sạch (0 lỗi/cảnh báo) — kiểm lại 17/12/2026 |
| `npm run typecheck` | sạch — kiểm lại 17/12/2026 |
| `npm run build` | thành công, 25 route — kiểm lại 17/12/2026 |
| Smoke test API (148 check) | PASS=148 FAIL=0 (bản trước khi sửa menu mobile) — bao gồm: demo riêng, giới hạn tần suất, hạn mức gói, đổi mật khẩu, sửa/xoá nội dung, export, cross-user 404, migration DB cũ |
| Kiểm thử trình duyệt (desktop + 390px) | landing/login/signup/demo, tạo lịch 1 bài, sửa bài, tạo campaign, sửa chiến dịch, library tìm kiếm, settings (lưu hồ sơ, đổi mật khẩu, xoá tài khoản demo) đều hoạt động; không tràn ngang; không lỗi console |
| Migration DB cũ (thiếu cột `users.is_guest`) | tự thêm cột, demo có `is_guest=1`, signup `is_guest=0` |
| Nhánh AI qua endpoint miễn phí không cần key (Kilo Code gateway, model `kilo-auto/free`) | thành công — tạo calendar (1 bài) và tạo campaign (`slow_day`/SMS) trả về `source: "ai"`, `notice: null`; nội dung tuân theo hồ sơ tiệm (đãi 20% off first visit, booking link, nhắc "Reply STOP to opt out." cho SMS) |
| Nhánh AI qua **Google Gemini** (key AI Studio trong `.env.local`, `AI_MODEL=gemini-3.8-flash`) | thành công — calendar (`source: "ai"`, 9.4s) và campaign `slow_day`/SMS (`source: "ai"`, 11.4s, có "20% off your first visit", booking link, "Reply STOP to opt out."); request đầu tiên sau khi khởi động bị quá 45s → fallback template (app xử lý an toàn) |
| Chính sách mật khẩu 12–72 ký tự | signup 11 → 400, 73 → 400, 12 → 200; đổi mật khẩu 10 → 400, 73 → 400, 12 → 200; login mới 200/cũ 401; HTML `/signup` có `minLength="12"`, `maxLength="72"` |
| Tin cậy IP (`TRUST_PROXY`) | mặc định: 30 login với 30 `X-Forwarded-For` giả vẫn chung bucket → request 31 → 429; `TRUST_PROXY=1`: IP `9.9.9.9` → 429 ở request 31 nhưng IP `8.8.8.8` vẫn được xử lý bình thường |
| Rate limit mới cho `/api/generate/campaign` (burst 25/5min/user), `PATCH status` và `DELETE /api/content/[id]` (edit 120/5min/user) | code kiểm chứng qua lint/typecheck/build + thao tác thủ công (PATCH status hợp lệ/400, DELETE 200, oversized body → 400) |
| Atomic usage (`insertContentBatchWithUsage`) | test: 6 request thành công (used=6/7), 2 request song song → một 200 + một 402 `limit_reached`; request thứ 8 tuần tự → 402 |
| Xóa title chiến dịch qua PUT (body có `"title": ""`) | thành công — title về `""` sau khi cập nhật |
| Confirm trước xoá tài khoại | đã có `window.confirm` trong `AccountPanel.handleDelete` |

Lưu ý: sau khi sửa `src/components/AppShell.tsx` (menu mobile: đóng bằng Escape, khóa cuộn, `role="dialog"`) tôi đã build lại và kiểm lại trên trình duyệt; smoke 148 check chưa chạy lại (thay đổi chỉ giao diện menu).

## Chưa kiểm (cần key/thử thực tế)

1. ~~Chạy thử với `AI_API_KEY` thật~~ — đã test với key Google Gemini (AI Studio) và endpoint miễn phí Kilo; chưa test provider trả phí khác (OpenRouter/Groq/Cohere).
2. Stripe test-mode trọn vòng (code đã nối; cần khóa + Price + webhook secret thật của chủ dự án).
3. Deploy thật lên VPS/Docker + domain/HTTPS (SQLite một instance; serverless/nhiều instance mới cần Postgres/Turso).
4. Luật sư rà soát `/privacy` và `/terms`; điền tên doanh nghiệp, email liên hệ.
5. Phỏng vấn 5–10 chủ tiệm nail thật (đã có gợi ý trong `docs/MARKET_NOTES.md` mục 4).

## Điểm cần biết trước khi bán

- Mọi dữ liệu mẫu là hư cấu; chưa có khách trả tiền.
- `privacy`/`terms` là bản mẫu tiếng Anh.
- Rate limit chỉ đúng trong 1 tiến trình.

## Đợt qua đêm 18/12/2026 (branch `feat/ui-security-polish`, PR #9 — CHƯA merge vào main)

- UI/UX: Settings anchor nav + sticky save khi dirty; landing pricing gói nổi bật nền mận/viền vàng + ảnh sample output; Create tone chips (validate server); Library xóa optimistic + Undo 6s thay `window.confirm`.
- Backend: `listContent` phân trang có trần (dashboard 60, library 300 + ghi chú), export cap 5000 kèm `contentTotal`/`truncated`, health cache probe DB 5s + so token `timingSafeEqual` + `no-store`.
- Bảo mật: honeypot signup + chặn disposable email; proxy `clientKey` khớp ratelimit (`TRUST_PROXY=0` không tin XFF, Vercel tin như proxy, chống NaN hops); prompt injection — notes/offer JSON-encode dạng untrusted data, system prompt cấm làm theo lệnh trong profile/notes. Pentest vòng 2: 35/35 PASS (CSRF, GET logout 405, XFF spoof vẫn 429, injection không lộ prompt).
- A11y/perf: focus trap dialog + menu mobile (Tab wrap, trả focus), `aria-expanded`; hero Image `sizes`; EditContentDialog lazy-load (chunk riêng, chỉ tải khi mở sửa); audit contrast WCAG — muted ≥5.0, rose-dark ≥5.21, trắng trên rose 4.65, gold trên plum 5.17 (đều đạt AA), placeholder nâng từ muted/80 (~4.0) lên muted đầy (6.23 trên trắng).
- Kiểm chứng: `npm run verify` (lint + typecheck + 9 unit test + build + smoke 17/17) xanh ở mỗi commit của đợt này. Chưa merge, chưa deploy — chờ chủ dự án duyệt PR #9.
