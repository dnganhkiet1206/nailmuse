# CURRENT_STATUS — Trạng thái Polisha AI

Cập nhật lần cuối: 23/12/2026 (main `2a7671d`, PR #151; vòng sâu 3 security/UX đang triển khai trên branch `feat/security-ux-round3`).

## Vòng sâu 3 (23/12/2026, branch `feat/security-ux-round3`)

Bảo mật/doanh thu: guest/unverified không mint link attribution (403); canonical Proton (bỏ chấm, 3 domain một identity) + Yahoo disposable (cắt -keyword); AI daily budget chỉ claim khi đã giữ slot (queue đầy không đốt ledger); past-due grace sweeper trong publish cron (quá 7 ngày hạ gói dù không có webhook mới); consume reset/đổi mật khẩu xóa toàn bộ token anh em; invoice.paid muộn không ghi đè chargeId (watermark); referral chỉ tính paid/trialing hoặc mule ≥30 ngày có usage trong 30 ngày gần nhất; trần outcome_events 200/user/ngày. Code/UX: timezone hôm nay thống nhất theo ngày local của tiệm (client gửi localDate, validate ±1 ngày); Settings không chặn render bởi publish runner (after() + throttle 60s); Rebook nạp đủ khách (listAllClients, hiện tổng); free tools dùng CopyButton chung; gộp bước caption-ảnh→đăng IG (không upload lại, upload chỉ khi Approve/Queue), Rebook một khối giờ/perk/margin + toggle kênh ở header + clients=0 add/import lên trên mở sẵn, một nguồn ticket/split, lưu Google review link tại chỗ, WeekQueue cạnh Copy all, Join chỉ lưu kênh tick, onboarding activation đi thẳng đích không tốn generation. Chưa deploy/chi tiền/khóa thật/gửi đăng thật; không lấy tiền khách tiệm trước.

## Tình trạng hiện tại

Đợt 20–21/12/2026 (PR #25–#52, CI xanh, smoke 23/23, pentest 35/35): redesign một màn hình một nhiệm vụ; trial 14 ngày + gói năm tặng 2 tháng; waitlist + email xác nhận + xuất CSV admin; SEO EN/VI; free tools (caption, review reply, empty-chair calculator) + hub; referral invite; trang so sánh booking software; sticky CTA mobile; share buttons; welcome email; chiến dịch gift card / lấp lịch huỷ / sinh nhật; gộp guard tạo nội dung dùng chung (xóa 293 dòng lặp); fix ngày khách tương lai/không tồn tại, link profile, nhãn EN/VI. Định hướng: lớp marketing cộng thêm $19 cho chủ tiệm Việt ở Mỹ (`docs/GROWTH_PLAN.md`). Chưa deploy, chưa khóa thật, chưa khách trả tiền — quyết định deploy thuộc chủ dự án.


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

## Đợt qua đêm 18/12/2026 (branch `feat/ui-security-polish`, PR #9 — đã merge vào `main` tại commit `5583416`)

- UI/UX: Settings anchor nav + sticky save khi dirty; landing pricing gói nổi bật nền mận/viền vàng + ảnh sample output; Create tone chips (validate server); Library xóa optimistic + Undo 6s thay `window.confirm`.
- Backend: `listContent` phân trang có trần (dashboard 60, library 300 + ghi chú), export cap 5000 kèm `contentTotal`/`truncated`, health cache probe DB 5s + so token `timingSafeEqual` + `no-store`.
- Bảo mật: honeypot signup + chặn disposable email; proxy `clientKey` khớp ratelimit (`TRUST_PROXY=0` không tin XFF, Vercel tin như proxy, chống NaN hops); prompt injection — notes/offer JSON-encode dạng untrusted data, system prompt cấm làm theo lệnh trong profile/notes. Pentest vòng 2: 35/35 PASS (CSRF, GET logout 405, XFF spoof vẫn 429, injection không lộ prompt).
- A11y/perf: focus trap dialog + menu mobile (Tab wrap, trả focus), `aria-expanded`; hero Image `sizes`; EditContentDialog lazy-load (chunk riêng, chỉ tải khi mở sửa); audit contrast WCAG — muted ≥5.0, rose-dark ≥5.21, trắng trên rose 4.65, gold trên plum 5.17 (đều đạt AA), placeholder nâng từ muted/80 (~4.0) lên muted đầy (6.23 trên trắng).
- Kiểm chứng: `npm run verify` (lint + typecheck + 9 unit test + build + smoke 17/17) xanh ở mỗi commit của đợt này.

## Đợt 18/12/2026 — port lại tính năng đợt 1+2 lên bản clone GitHub (`main` từ `5583416`)

Bối cảnh: ổ ngoài chứa bản cũ mất kết nối; repo mới clone từ GitHub (đã có PR #9). Đã port lại trên nền code mới (giữ i18n? không đổi, rate limit, bounded queries, unit test, smoke, migration cột).

- **Prompt "giọng người thật" + trí nhớ**: `SYSTEM_PROMPT` thêm luật voice (1 ý, 1 CTA, 0–2 emoji, cấm hype/khan hiếm giả/guilt, không bịa giá, không chê ngoại hình); `recentBlock` đưa 12 nội dung gần nhất (kind, topic, hook, body rút gọn, feedback) vào prompt calendar / campaign / review reply; cấm lặp hook/angle; prompt injection vẫn đóng gói JSON untrusted.
- **Feedback "Would you use this?"**: cột `content_items.feedback` (`''`/`yes`/`edit`/`no`), migration tự thêm cột cho DB cũ; `PATCH /api/content/[id]` nhận `status` và/hoặc `feedback` (giá trị lạ 400, `{}` 400, không có item 404, owner-scoped); `updateContentFeedback`; component `FeedbackPrompt` gắn trên thẻ lịch, campaign, review reply; `updateContent` giữ feedback khi sửa.
- **AI trả lời Google review an toàn**: `ContentKind` thêm `"reply"`; `POST /api/generate/reply` (auth, rate limit `gen` 25/5 phút, hạn mức tháng, validate rating nguyên 1–5, review 5–1200 ký tự, tên ≤60, ghi chú ≤400, khóa 1 generation, lưu DB atomic, trả `{reply, source, notice, usage}`); prompt riêng 4–5★ cảm ơn + mời quay lại, 1–3★ xin lỗi + mời liên hệ riêng; guardrail `isSafeReviewReply` chặn hoàn tiền/giảm giá/quà/free/credit, xin sửa–xoá–đổi review, đe doạ/kiện tụng, quá ngắn/dài; fallback `buildTemplateReviewReply` cho 1–5★ (template không nhắc refund/giảm giá/review removal, lọc ký tự tên khách); UI `/app/reviews` (`ReviewReplyStudio`: chọn sao, tên khách, review có đếm ký tự, ghi chú; loading/error/limit/empty; sửa/copy/xoá undo/feedback/notice); `LibraryView` lọc "Review replies"; `EditContentDialog` nhãn riêng; Overview thống kê + thẻ link; `AppShell` thêm mục Reviews (bottom nav 6 mục).
- **Campaign `rebook`**: thêm `{ value: "rebook", label: "Remind regulars to rebook" }`, template SMS/Email/IG DM + `FALLBACK_OFFERS.rebook`, prompt riêng (không đoán số tuần, không guilt, không bịa giảm giá); luật prompt `review_request` (không ưu đãi đổi review, không lọc chỉ khách vui); SMS template tự nối "Reply STOP to opt out." như các loại khác.
- **Sửa lỗi nhỏ phát hiện khi làm**: import runtime trong `ai.ts`/`templates.ts` thêm đuôi `.ts` để chạy trực tiếp bằng `node --test`; `tests/review-reply.test.ts` kiểm guardrail, template 1–5★, fallback khi thiếu AI, rebook SMS/Email, migration DB cũ + owner-scoping feedback, counts; `tests/content-pagination.test.ts` thêm `replies: 0`; `scripts/smoke.mjs` thêm 5 check (rebook, review reply, validate rating/review, PATCH feedback/status, trang `/app/reviews`, export có reply + feedback) → 22 check.
- **Kiểm chứng (18/12/2026)**: `npm test` 28/28 pass; `npm run build` sạch; `npm run smoke` 22/22 pass; chạy lại `npm run verify` sau khi sửa smoke để chốt log.
- **Chưa kiểm với AI thật**: bản clone không có `.env.local`/khóa AI → nhánh gọi model thật cho review reply/rebook/trí nhớ 12 nội dung chỉ kiểm qua fallback template + unit test guardrail; cần test lại bằng Gemini/OpenAI thật khi có khóa.
- **Chưa kiểm UI trên trình duyệt**: `/app/reviews` mới chỉ được smoke kiểm HTML trả 200 + tiêu đề; chưa bấm thử form/feedback trên trình duyệt thật (desktop/mobile) trong bản clone này.
- **Chưa làm (treo)**: bộ eval 10–15 case; phỏng vấn chủ tiệm (so sánh Benadep/Zota); **chưa commit/push** (chờ Kiệt duyệt).

## Đợt 18/12/2026 — song ngữ EN/VI toàn giao diện

- Đã xong: cookie `polisha_locale` + `resolveLocale` (ưu tiên `?lang` > cookie > Accept-Language), `getRequestLocale()` server-side, `LocaleProvider` + `LocaleSwitch` EN | VI trên app shell/auth/landing; root layout `<html lang>` theo locale; landing `?lang=vi` vẫn giữ được khi share.
- Dictionary 12 module (`common`, `auth`, `shell`, `overview`, `calendar`, `campaigns`, `reviews`, `library`, `settings`, `content`, `errors`, `legal`), EN là nguồn gốc, VI cùng shape; dịch toàn bộ UI app + auth + settings + dialog/feedback/copy/undo + error/not-found/loading. Vocab và lỗi API được map sang VI; lỗi lạ giữ message gốc.
- Giữ tiếng Anh có chủ đích: nội dung AI/template và caption (đăng cho khách Mỹ), dữ liệu đã lưu, ngày `Mon, Dec 21`, tên kênh/nền tảng/format, plan label, metadata title. `privacy`/`terms` vẫn tiếng Anh + ghi chú VI rằng bản tiếng Anh là bản chính thức.
- Kiểm chứng: `npm run verify` EXIT=0 — lint/typecheck sạch, 36/36 unit test (thêm `tests/i18n.test.ts` kiểm precedence + parity + map lỗi), build sạch, smoke 23/23. Đã bấm thử EN ↔ VI trên trình duyệt: cookie đổi, `<html lang>` đổi, nội dung SSR đổi ngay; xem `/app`, `/app/create`, `/app/campaigns`, `/app/reviews`, `/app/library`, `/app/settings`, `/forgot-password`, `/privacy` ở VI.
- Chưa kiểm/rủi ro: câu chữ VI chưa được người bản ngữ rà soát; chưa test mọi lỗi API thật ở VI (mới kiểm map qua unit test); `global-error.tsx` vẫn tiếng Anh; **chưa commit/push** (chờ Kiệt duyệt).

## Hướng phát triển tiếp theo (đề xuất, chưa chốt)

- Nghiên cứu 18/12/2026: `docs/NEXT_DIRECTION.md` (cập nhật đối thủ trong `docs/MARKET_NOTES.md` mục 7).
- Khuyến nghị: **chưa thêm tính năng lớn**; chạy 15 case `AI_EVALS`, deploy URL thật, rồi trial 5–10 tiệm theo `docs/TRIAL_KIT.md` trong 30 ngày; chỉ xây thêm (onboarding, nội dung theo dịp, nhắc quay lại, giá trị Pro) khi trial có bằng chứng. Không làm auto-post, ảnh/video AI, booking, SMS hay AI receptionist giai đoạn này.

## Đợt 18/12/2026 — cải tiến nhỏ, trau chuốt web (không thêm tính năng lớn)

- **Landing/SEO**: FAQ EN+VI nói thật là chưa hỗ trợ tự động đăng/lên lịch (bỏ câu hứa "roadmap"); metadata title/description + OG locale theo ngôn ngữ; JSON-LD `inLanguage`/`description` theo locale; sitemap thêm `/?lang=vi` kèm alternates.
- **Tiêu đề trang song ngữ**: `src/lib/messages/meta.ts` + `generateMetadata()` theo locale cho login, signup, forgot/reset password, verify-email, overview, content calendar, campaigns, review replies, library, salon settings.
- **Onboarding**: checklist 3 bước thành thẻ có thanh tiến độ, đánh dấu bước đã xong và làm nổi bật bước kế tiếp; banner thiếu hồ sơ ở 3 studio hiện khi thiếu hồ sơ cốt lõi (tên + dịch vụ + link đặt lịch; review chỉ cần tên + link) thay vì chỉ khi trống tên tiệm (`src/lib/profile.ts`).
- **Review replies**: thêm chip "Ví dụ 5 sao / 2 sao" điền đánh giá mẫu hư cấu (tiếng Anh, ghi rõ là ví dụ, không tự gửi, không đụng dữ liệu thật) để chủ tiệm thử nhanh.
- **Email giao dịch song ngữ theo locale người nhận** (`src/lib/emailTemplates.ts`): email xác minh + đặt lại mật khẩu dùng EN/VI theo locale client gửi lên hoặc cookie/Accept-Language; `signup`/`forgot-password`/`resend-verification` nhận locale; nút gửi lại email báo lỗi VI rõ ràng khi không gửi được (API trả 502 nếu Resend từ chối thay vì báo "đã gửi").
- **Luồng tài khoản**: đổi mật khẩu xong chuyển về `/login?reset=1` kèm thông báo VI/EN xác nhận; mở `/verify-email` không có token báo lỗi ngay (không gọi API); bổ sung map lỗi gửi email mới vào `apiErrorText`; đồng bộ README/PROJECT_CONTEXT (bỏ câu "chưa có xác thực email", cập nhật 42 unit test).
- **Thông báo & tiện dụng**: thông báo mẫu/AI fallback (`noticeText`) đã dịch VI; `LocaleSwitch` thành segmented control dễ bấm hơn (nút min 32×36px, trạng thái đang chọn rõ); `/privacy` bổ sung cookie ngôn ngữ `polisha_locale` + nhà cung cấp gửi email Resend, cập nhật ngày 18/12/2026.
- **Kiểm chứng**: `npm run verify` EXIT=0 — lint/typecheck sạch, 42/42 unit test (thêm `tests/ux-polish.test.ts`, cập nhật `tests/i18n.test.ts`), build sạch, smoke 23/23. Kiểm trình duyệt thật trên `next start` cổng 3100 (env Resend giả): landing EN/VI title/meta/FAQ/JSON-LD; đăng ký mới bằng VI; checklist 0/3 đúng; bấm "Gửi lại liên kết" hiện lỗi VI khi Resend từ chối; chip ví dụ 5 sao điền form và tạo câu trả lời mẫu lưu thư viện; banner thiếu hồ sơ hiện ở `/app/create` dù đã có tên tiệm; thông báo mẫu hiển thị tiếng Việt; `/login?reset=1` hiện thông báo đổi mật khẩu xong bằng tiếng Việt; `/verify-email` thiếu token báo lỗi VI và không gọi API.
- **Chưa kiểm/rủi ro**: chưa gửi/nhận email thật qua Resend (máy không có key thật); câu chữ VI mới chưa có người bản ngữ rà soát; chưa đo lại giao diện mobile thật sau khi đổi `LocaleSwitch` (mới kiểm DOM/desktop); **chưa commit/push** (chờ Kiệt duyệt).

## Hợp nhất 18/12/2026 — rebase đợt i18n/polish lên các tính năng mới trên `main`

- Remote `main` đã đổi thương hiệu sang **Polisha AI** (`0e00d40`, cookie `polisha_locale`) và thêm các tính năng: ảnh→caption, trợ lý lấp ghế + tuần theo mùa, Review Booster + link đánh giá Google, nhắc khách đặt lại (rebook), nhập danh sách khách (paste/CSV), tạo bản mới từ thư viện.
- Đã rebase commit i18n/polish lên `main` mới: giữ toàn bộ bản dịch EN/VI (dictionary `src/lib/messages/*`), checklist onboarding, chip ví dụ review, email song ngữ, metadata theo locale; đổi toàn bộ chuỗi `NailMuse` → `Polisha AI`; thêm bản dịch cho ô “Google review link”, nút “Bản mới” ở thư viện, thẻ “Việc kéo khách” ở tổng quan.
- Kiểm chứng: `npm run verify` EXIT=0 — lint sạch (1 warning có sẵn ở route booster của remote), typecheck sạch, 45/45 unit test, build sạch, smoke 23/23. Kiểm trình duyệt (demo, VI): `/app`, `/app/create`, `/app/campaigns`, `/app/reviews`, `/app/rebook`, `/app/library`, `/app/settings` đều render 200, không lỗi runtime.
- Chưa kiểm: các khối UI mới từ remote (Rescue/Review Booster/Rebook/Seasonal) hiện vẫn tiếng Anh trong giao diện VI; chưa test luồng nhập khách/Stripe thật; chưa test mobile thật.

## Đợt 18/12/2026 — kéo code mới, dịch nốt các tính năng mới + sửa lỗi nhỏ

- **Đồng bộ tiếng Việt cho toàn bộ khối mới của remote**: thêm 5 dictionary song ngữ mới trong `src/lib/messages/` — `rescue.ts` (lấp ghế trống), `booster.ts` (Review Booster), `seasonal.ts` (tuần theo mùa), `photo.ts` (ảnh → caption), `rebook.ts` (nhắc khách quay lại + nhập danh sách khách). Các component `RescueStudio`, `ReviewBoosterStudio`, `SeasonalStrip`, `PhotoCaptionStudio`, `RebookStudio` chuyển hẳn sang dùng `useLocale()` + dictionary; bỏ `STUDIO_STRINGS` trùng lặp trong `src/lib/i18n.ts`; thêm tiêu đề trang `/app/rebook` song ngữ (`meta.rebook`); bổ sung 8 thông báo lỗi API mới vào `apiErrorText`.
- **Rebook**: lỗi khi viết tin nhắn nhắc / đánh dấu / xoá / nhập khách giờ hiển thị rõ bằng tiếng của người dùng thay vì im lặng; sửa lỗi ngữ pháp mẫu tin nhắn tiếng Anh (“1 week”, “since your last set” thay vì “1 weeks” / “your your nails”).
- **Landing/tiếp cận**: dịch nốt nhãn “Sample output” theo locale (trước bị hard-code tiếng Anh); đổi thẻ mẫu trong hero từ `h3` sang `p` để hết lỗi thứ tự tiêu đề; tăng tương phản nút `btn-rose` (nền `rose-dark`, hover `ink`) và chữ “AI” trên nền sáng (`rose-dark`) — Lighthouse EN/VI đạt 1.0 cả accessibility, best practices, SEO.
- **Kiểm chứng**: `npm run verify` EXIT=0 (lint 0 lỗi, typecheck sạch, 46/46 unit test, build sạch, smoke 23/23); kiểm trình duyệt VI trên bản build: các trang `/app/create`, `/app/campaigns`, `/app/reviews`, `/app/rebook` hiển thị tiếng Việt; bấm thử Lấp ghế trống, Viết bộ Review Booster, tuần theo mùa, thêm khách, viết tin nhắn nhắc, nhập khách đều chạy và thông báo mẫu hiện tiếng Việt.
- **Chưa kiểm/rủi ro**: chưa thử gửi ảnh thật ở Ảnh → caption trên trình duyệt; chưa test luồng Stripe/Resend thật; các nội dung sinh ra cho khách Mỹ vẫn tiếng Anh theo thiết kế; thay đổi chưa commit/push.
