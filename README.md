# Polisha AI — AI Marketing Assistant cho tiệm nail (Mỹ)

Polisha AI là một web app SaaS giúp chủ tiệm nail ở Mỹ có nội dung marketing hằng tuần mà không cần biết marketing: lịch đăng bài 1–14 ngày cho Instagram / TikTok / Facebook / Google, các chiến dịch SMS / Email / Instagram DM (lấp ngày vắng khách, kéo khách quay lại, nhắc khách quen đặt lại, xin review Google, khuyến mãi lễ, giới thiệu dịch vụ mới, giới thiệu bạn bè) và **trả lời Google review an toàn** (không hứa hoàn tiền/giảm giá, không xin sửa/xoá review).

> Đây là **MVP sẵn sàng cho dùng thử thật**: thanh toán Stripe và email quên mật khẩu đã nối code (chỉ cần điền khóa trong `.env.local`), nhưng chưa có khách trả tiền thật và chưa được kiểm chứng nhu cầu thị trường. Toàn bộ dữ liệu mẫu (Luxe Nails & Spa, `luxenails.example.com`...) là hư cấu. Nghiên cứu đối thủ & thị trường: `docs/MARKET_NOTES.md`.

## Đang có gì

- **Landing page + bảng giá + FAQ** (Free / Starter $19 / Pro $39) — định vị "không cần đổi phần mềm booking"; nút nâng cấp nối Stripe Checkout (chưa cấu hình khóa thì báo rõ billing chưa kết nối). **Song ngữ EN/VI toàn bộ giao diện**: landing dùng `?lang=vi` (hreflang + JSON-LD), app/auth/settings có nút EN | VI lưu lựa chọn trong cookie `polisha_locale` (ưu tiên `?lang` > cookie > Accept-Language). Nội dung AI/template và caption vẫn **tiếng Anh** để đăng cho khách Mỹ; chỉ giao diện + hướng dẫn đổi ngôn ngữ.
- **Đăng ký / đăng nhập / demo** — mật khẩu 12–72 ký tự băm bằng scrypt, phiên đăng nhập lưu trong SQLite qua cookie `httpOnly` (tự hết hạn sau 7 ngày không dùng). Demo tạo **workspace riêng cho từng khách** (salon mẫu hư cấu + vài bài gợi ý sẵn, chỉ dùng template, tối đa 20 lượt), tự dọn sau 24 giờ. Honeypot + chặn email dùng một lần khi đăng ký. Đổi mật khẩu được trong Settings (tài khoản thường).
- **Giới hạn tần suất cơ bản** (rate limit trong bộ nhớ): đăng ký, đăng nhập, demo, tạo nội dung (25/5 phút/user), sửa/xoá nội dung, đổi mật khẩu, quên mật khẩu.
- **Khu vực làm việc `/app`**:
  - **Overview**: thống kê số nội dung, lượt dùng trong tháng, việc cần làm tiếp theo, link nhanh tới 3 công cụ.
  - **Content calendar** (`/app/create`): chọn mục tiêu, nền tảng, 1–14 bài, ngày bắt đầu (tùy chọn — có thì ghi ngày thật kiểu "Mon, Dec 21") → nhận hook, caption, hashtag, ý tưởng hình ảnh, CTA, giờ đăng gợi ý. Copy từng bài hoặc copy tất cả; **sửa nội dung** trước khi đăng.
  - **Campaigns** (`/app/campaigns`): 19 kiểu chiến dịch (lấp ngày vắng, lấp lịch huỷ, kéo khách cũ, nhắc khách quen, xin review, lễ/mùa, dịch vụ mới, giới thiệu bạn, sinh nhật, xác nhận lịch hẹn...; không cọc/gift card/gói trả trước cho khách của tiệm) × 3 kênh (SMS, Email, Instagram DM), kèm mẹo trước khi gửi; SMS luôn có dòng opt-out; **sửa nội dung** trực tiếp.
  - **Review replies** (`/app/reviews`): dán review Google, chọn 1–5 sao, viết reply ngắn lịch sự để tự copy & đăng. Review 4–5★ cảm ơn + mời quay lại; 1–3★ xin lỗi + mời liên hệ riêng; guardrail server chặn đề cập hoàn tiền/giảm giá/quà tặng, xin sửa/xoá review hoặc đe doạ pháp lý và tự dùng template an toàn nếu AI vi phạm.
  - **Feedback "Would you use this?"** trên mỗi thẻ nội dung (Yes / Needs big edits / No) — lưu vào DB và đưa vào "trí nhớ" 12 nội dung gần nhất cho lần viết sau.
  - **Library** (`/app/library`): lưu mọi nội dung đã tạo, lọc theo loại (bài viết, chiến dịch, review reply, đã dùng), tìm kiếm không dấu, nhóm theo thời gian, copy, sửa, đánh dấu đã dùng, xoá có Undo 6 giây (tối đa hiển thị 300 mục gần nhất, có ghi chú khi bị cắt).
  - **Salon settings** (`/app/settings`): tên tiệm, thành phố, bảng giá dịch vụ, sở trường, giọng văn, link đặt lịch, khách hàng mục tiêu, ưu đãi hiện tại (có thanh mục lục + nút Lưu dính khi có thay đổi); đổi mật khẩu; xem gói + giới hạn tháng; **xuất dữ liệu JSON**; **xoá tài khoản** (tắt trong demo).
- **Giới hạn theo gói**: Free 7 lượt/tháng, Starter 30, Pro 200, Demo 20 (mỗi lần tạo lịch, tạo campaign hoặc viết review reply tính 1 lượt, không phụ thuộc số ngày). Hạn mức trừ nguyên tử trong 1 transaction để hai request song song không vượt gói.
- **Hai chế độ viết**:
  - Chưa cấu hình gì (`AI_API_KEY` và `AI_BASE_URL` trống) → dùng **template dựng sẵn** cho tiệm nail, có ghi chú rõ là template (không giả vờ là AI).
  - Có `AI_API_KEY` (hoặc `OPENAI_API_KEY`) → gọi API tương thích OpenAI để viết nội dung theo hồ sơ tiệm; nếu lỗi hoặc trả về sai định dạng thì tự quay về template và báo cho người dùng. Prompt có luật "giọng chủ tiệm thật" (1 ý, 1 CTA, cấm hype/khan hiếm giả/guilt, không bịa giá, tối đa 2 emoji), nhớ 12 nội dung gần nhất kèm feedback để tránh lặp, và chống prompt injection bằng cách đóng gói dữ liệu người dùng dưới dạng JSON không đáng tin.
  - Chỉ đặt `AI_BASE_URL` → dùng endpoint **không cần API key** (vd free tier ẩn danh của OVHcloud/Kilo); code không gửi `Authorization` khi không có key. Có trần cuộc gọi AI/ngày (`AI_DAILY_CALL_LIMIT`, mặc định 2000) và giới hạn số request đồng thời.
- **Xác minh email & quên mật khẩu** (Resend, chưa cấu hình thì báo rõ): đăng ký gửi link xác minh dùng một lần, hết hạn 24 giờ; bật Resend thì viết AI trực tiếp yêu cầu email đã xác minh (chưa xác minh vẫn dùng template), có nút gửi lại trong app. Quên mật khẩu (`/forgot-password` → `/reset-password`): token một lần, hết hạn 60 phút, đổi xong đăng xuất mọi phiên. Email giao dịch song ngữ EN/VI theo locale người nhận.
- **Thanh toán Stripe**: Checkout cho Starter/Pro, Billing Portal để đổi/hủy gói, webhook có kiểm chữ ký là nguồn sự thật cập nhật `users.plan` (kể cả hạ gói khi hủy). Chưa cấu hình khóa thì nút nâng cấp báo "billing chưa kết nối", không trừ tiền ai.
- **Sẵn sàng deploy**: `Dockerfile` + `docker-compose.yml` (SQLite trên volume bền), `/api/health`, security headers + CSP, PWA manifest + OG image, CI GitHub Actions + `npm run verify` (lint/typecheck/unit test/build/smoke trên DB tạm). Có `scripts/backup.mjs` (`npm run backup`, dùng `VACUUM INTO`).
- **Vòng sâu 3 security/UX (23/12/2026, branch `feat/security-ux-round3`)**: guest/unverified không mint link tracking; canonical email Proton/Yahoo chống farm trial/quota/mã join; AI budget không đốt khi queue đầy; past-due sweeper hạ gói sau grace 7 ngày; token reset anh em bị xóa khi consume/đổi mật khẩu; watermark chống invoice.paid muộn ghi đè charge; referral chặt hơn (paid hoặc ≥30 ngày + usage gần đây); trần outcome/ngày; timezone ngày local của tiệm thống nhất; Settings không chặn render bởi publish runner; Rebook đủ khách + gộp khối giờ/perk; caption ảnh đăng IG không upload lại (upload khi Approve); một nguồn ticket/split; review link lưu tại chỗ; Join chỉ lưu kênh tick; activation onboarding đi thẳng đích.
- **Tăng trưởng (20–21/12/2026)**: trial 14 ngày + gói năm tặng 2 tháng, waitlist + email xác nhận + xuất CSV admin, free tools (caption/review reply/empty-chair calculator) + hub, referral invite, trang so sánh booking software, SEO EN/VI + `llms.txt`, sticky CTA mobile, welcome email. Kế hoạch: `docs/GROWTH_PLAN.md`.
- **Trang pháp lý & SEO**: `/privacy`, `/terms` (bản mẫu tiếng Anh, **cần luật sư rà soát** và điền tên/email/địa chỉ thật trước khi mở công khai), `robots.txt`, `sitemap.xml`, metadata/OpenGraph, favicon, trang lỗi thân thiện (`error.tsx`, `global-error.tsx`).

## Chạy thử trên máy

Yêu cầu: Node.js **>= 22.5** (đang test với Node 26.5.0). App dùng module SQLite có sẵn của Node (`node:sqlite`) nên không cần cài cơ sở dữ liệu riêng.

```bash
cd "/Users/danganhkiet/Documents/polisha"
npm ci               # cài đúng phiên bản khóa trong package-lock
npm run dev          # mở http://localhost:3000
```

- Muốn xem nhanh: bấm **"Try the demo workspace — no signup"** ở trang Log in (hoặc nút demo trên trang chủ).
- Tạo tài khoản thật (local): **Start free** → điền email + mật khẩu (12–72 ký tự).
- Chạy bản production tại máy:

```bash
npm run build
npm run start        # http://localhost:3000
```

Các lệnh kiểm tra:

```bash
npm run verify       # lint + typecheck + unit test + build + smoke
npm run backup       # sao lưu DB SQLite (VACUUM INTO) ra thư mục backups/
```

### Ghi chú về ổ lưu trữ

- Repo hiện nằm trong `Documents/polisha` (bản clone từ GitHub sau khi ổ ngoài `/Volumes/Extreme SSD` ngắt kết nối).
- Nếu chạy lại trên ổ exFAT, macOS tạo file ẩn `._*` — project đã bỏ qua trong `tsconfig.json`/`eslint.config.mjs`; không xoá thủ công.
- DB cũ được tự nâng cấp nhẹ khi khởi động (thêm cột thiếu như `content_items.feedback`, `users.is_guest`, ...); không cần xoá DB cũ.
- Muốn sao lưu dữ liệu: `npm run backup` hoặc copy thư mục `data/`.

## Cấu hình (`.env.local`)

Tạo file `.env.local` trong `/Users/danganhkiet/Documents/polisha` (xem mẫu đầy đủ ở `.env.example`):

| Biến | Ý nghĩa | Mặc định |
| --- | --- | --- |
| `AI_API_KEY` | Key của OpenAI hoặc nhà cung cấp tương thích OpenAI. Bỏ trống = chế độ template. (`OPENAI_API_KEY` cũng được chấp nhận.) | trống |
| `AI_BASE_URL` | Địa chỉ API chat completions. Chỉ đặt `AI_BASE_URL` (không cần `AI_API_KEY`) để dùng endpoint không cần key. | `https://api.openai.com/v1` |
| `AI_MODEL` | Tên model | `gpt-6-luna` |
| `AI_DAILY_CALL_LIMIT` | Trần cuộc gọi AI/ngày (vượt thì tự dùng template) | `2000` |
| `NM_DB_PATH` | Đường dẫn file SQLite | `data/polisha.db` |
| `NEXT_PUBLIC_APP_URL` | URL công khai của site (dùng cho metadata, sitemap, robots) | `http://localhost:3000` (hoặc `VERCEL_URL`) |
| `TRUST_PROXY` | Đặt `1` khi chạy sau reverse proxy có ghi đè `X-Forwarded-For` (Vercel tự bật qua `VERCEL=1`). Không đặt = mọi request dùng chung bucket `local` cho rate limit theo IP. | trống |
| `RESEND_API_KEY`, `EMAIL_FROM` | Gửi email quên mật khẩu qua Resend (bỏ trống thì API báo 503 rõ ràng) | trống |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO` | Billing Stripe (bỏ trống thì báo billing chưa kết nối) | trống |
| `HEALTH_TOKEN` | Token để `/api/health` trả chi tiết (header `x-health-token`) | trống |

**Không đưa `.env.local` lên mạng, không gửi qua chat/email.** File `.env*` đã nằm trong `.gitignore`.

### Kiến trúc & thư mục chính

```
src/
  app/
    page.tsx                  Landing + bảng giá + FAQ + CTA demo
    login/, signup/           Đăng nhập / đăng ký
    privacy/, terms/          Trang pháp lý (bản mẫu)
    error.tsx, global-error.tsx, not-found.tsx
    robots.ts, sitemap.ts, icon.svg
    app/                      Khu vực sau đăng nhập (layout tự kiểm tra phiên)
      page.tsx                Overview
      create/                 Content calendar
      campaigns/              Campaigns
      reviews/                Review replies (Google)
      library/                Thư viện nội dung
      settings/               Hồ sơ tiệm + mật khẩu + tài khoản
      error.tsx, loading.tsx
    api/
      auth/{signup,login,logout,demo,forgot-password,reset-password}/route.ts
      generate/{calendar,campaign,reply}/route.ts
      content/[id]/route.ts   PATCH trạng thái / feedback, PUT sửa nội dung, DELETE
      profile/route.ts        PUT cập nhật hồ sơ
      account/route.ts        DELETE xoá tài khoản
      account/password/route.ts  PUT đổi mật khẩu
      export/route.ts         GET xuất JSON
      billing/{checkout,portal,webhook}/route.ts  Stripe
      health/route.ts         Kiểm tra tình trạng
  components/                 UI (AppShell, CalendarStudio, CampaignStudio, ReviewReplyStudio, FeedbackPrompt, LibraryView, EditContentDialog, SettingsForm, PasswordForm, AccountPanel, DemoButton, LegalShell...)
  lib/
    db.ts                     SQLite schema + nâng cấp cột + truy vấn (node:sqlite)
    auth.ts                   scrypt, session cookie
    ai.ts                     Gọi AI tương thích OpenAI + chuẩn hoá JSON + fallback template + guardrail review reply
    templates.ts              Template lịch đăng bài, chiến dịch & review reply an toàn
    demo.ts                   Tạo workspace demo riêng + seed dữ liệu mẫu + dọn demo cũ
    ratelimit.ts              Rate limit trong bộ nhớ (fixed window)
    dates.ts                  Ngày ISO, nhãn ngày thật "Mon, Dec 21"
    site.ts                   URL công khai cho SEO
    options.ts, plans.ts, format.ts, types.ts, http.ts
docs/MARKET_NOTES.md          Ghi chú nghiên cứu đối thủ/thị trường (16–17/12/2026)
data/polisha.db              File SQLite (tự tạo khi chạy lần đầu, đã gitignore)
```

- Stack: Next.js 16.5.2 (App Router) + React 19 + TypeScript strict + Tailwind CSS 4; build bằng Turbopack.
- Font: Inter + Playfair Display tải qua `next/font/google` (cần mạng khi build lần đầu; đã build thành công, font được nhúng vào bản build).
- Bảo mật cơ bản: mọi API nội dung đều kiểm tra phiên và lọc theo `user_id` (người dùng A không xem/sửa/xoá được nội dung của người dùng B); link đặt lịch chỉ nhận `http(s)://`; mật khẩu băm scrypt có salt; cookie `httpOnly`, `sameSite=lax`, `secure` trên production; đổi mật khẩu yêu cầu mật khẩu hiện tại; tài khoản demo không đổi được mật khẩu/xoá.

## Giới hạn đã biết (đọc trước khi tính chuyện bán)

1. **Thanh toán đã nối code nhưng chưa bật.** Cần tài khoản Stripe, 2 Price ($19/$39), webhook secret và một lần test bằng thẻ test của Stripe trước khi thu tiền thật (xem `docs/LAUNCH_CHECKLIST.md`).
2. **SQLite = một instance.** Deploy bằng Docker trên VPS với volume bền là đủ cho giai đoạn đầu; Vercel/serverless hoặc chạy nhiều instance thì phải chuyển Postgres/Turso + rate limit dùng chung.
3. **Rate limit chỉ trong bộ nhớ của 1 tiến trình.** Reset khi khởi động lại server và không dùng chung giữa nhiều instance — đủ cho prototype 1 máy; khi deploy nhiều instance cần Redis/Upstash hoặc tương đương.
4. **Demo riêng theo phiên nhưng dọn theo lô.** Workspace demo cũ hơn 24 giờ bị xoá khi có người mới mở demo (không có cron chạy nền); dữ liệu demo không hiện với người khác.
5. **Xác minh email và quên mật khẩu đã nối code Resend nhưng chưa test vòng thật** (chưa có `RESEND_API_KEY`/`EMAIL_FROM` thật trong máy). Bật Resend thì viết AI trực tiếp mới yêu cầu xác minh email. Chưa có chính sách hoàn tiền. `privacy` và `terms` là bản mẫu tiếng Anh; tên doanh nghiệp/email/địa chỉ đọc từ env `LEGAL_*` (chưa điền thì hiện placeholder “sẽ cập nhật trước khi mở bán”, xem `docs/LEGAL_CHECKLIST.md`) và **chưa được luật sư rà soát** — không tự coi là tư vấn pháp lý.
6. **Đăng bài trực tiếp đã có code env-gated** cho Facebook Page/Instagram/Google Business Profile (chủ duyệt mới đăng, hoặc tự đăng nếu chủ bật riêng), nhưng chưa có khóa/app review thật nên chưa đăng thật. SMS/email khách vẫn do chủ tự gửi; app lưu thông tin khách/consent để chuẩn bị tin và tôn trọng opt-out.
7. **Chưa kiểm chứng thị trường.** Chưa có phỏng vấn khách hàng thật, chưa có ai trả tiền. Trước khi làm thêm tính năng, nên thử bán/cho dùng thử với 5–10 tiệm thật và đo xem họ có dùng lại và trả tiền không.
8. **AI viết có thể sai/chung chung.** Người dùng cần đọc lại trước khi đăng; các chiến dịch có nhắc không bịa giá/khuyến mãi, nhưng không có gì đảm bảo 100%. Bản trước (17/12/2026) đã test nhánh AI với endpoint miễn phí không cần key (Kilo Code gateway) và Google Gemini — tạo calendar và campaign đều trả về `source: "ai"`. **Trong bản clone GitHub hiện tại chưa có khóa AI** nên các tính năng mới (review reply, rebook, trí nhớ 12 nội dung) mới kiểm bằng template/guardrail/unit test, chưa kiểm lại với AI thật; cần test lại khi có khóa.
9. **Bản dịch tiếng Việt chưa được người bản ngữ rà soát.** Giao diện đã song ngữ EN/VI, nhưng câu chữ VI do người viết code dịch; cần chủ tiệm Việt đọc thử để chỉnh từ ngữ. Caption/nội dung AI vẫn tiếng Anh (đăng cho khách Mỹ), đúng chủ đích.

## Bước tiếp theo gợi ý (theo thứ tự)

1. Deploy bản Docker lên VPS + domain + HTTPS, điền khóa AI/Resend/Stripe (test mode), chạy hết `docs/LAUNCH_CHECKLIST.md`.
2. Xin phản hồi từ 5–10 chủ tiệm nail thật — ghi lại họ có dùng lại tuần thứ hai không, thích gì, thiếu gì. Xem `docs/MARKET_NOTES.md` mục 4.
3. Nếu có tín hiệu trả tiền: bật Stripe live, điền thông tin pháp lý thật + luật sư rà soát Terms/Privacy.
4. Chỉ khi có khách trả tiền mới cân nhắc tự động đăng bài / gửi SMS (cần duyệt trước khi gửi, tuân thủ SMS/TCPA).
