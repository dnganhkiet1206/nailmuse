# NailMuse — AI Marketing Assistant cho tiệm nail (Mỹ)

NailMuse là một web app SaaS (prototype) giúp chủ tiệm nail ở Mỹ có nội dung marketing hằng tuần mà không cần biết marketing: lịch đăng bài 1–14 ngày cho Instagram / TikTok / Facebook / Google, và các chiến dịch SMS / Email / Instagram DM (lấp ngày vắng khách, kéo khách quay lại, xin review Google, khuyến mãi lễ, giới thiệu dịch vụ mới, giới thiệu bạn bè).

> Đây là **MVP sẵn sàng cho dùng thử thật**: thanh toán Stripe và email quên mật khẩu đã nối code (chỉ cần điền khóa trong `.env.local`), nhưng chưa có khách trả tiền thật và chưa được kiểm chứng nhu cầu thị trường. Toàn bộ dữ liệu mẫu (Luxe Nails & Spa, `luxenails.example.com`...) là hư cấu. Nghiên cứu đối thủ & thị trường: `docs/MARKET_NOTES.md`.

## Đang có gì

- **Landing page + bảng giá + FAQ** (Free / Starter $19 / Pro $39) — định vị "không cần đổi phần mềm booking"; nút nâng cấp nối Stripe Checkout (chưa cấu hình khóa thì báo rõ billing chưa kết nối).
- **Đăng ký / đăng nhập / demo** — mật khẩu băm bằng scrypt, phiên đăng nhập lưu trong SQLite qua cookie `httpOnly`. Demo tạo **workspace riêng cho từng khách** (salon mẫu hư cấu + vài bài gợi ý sẵn), tự dọn sau 24 giờ. Đổi mật khẩu được trong Settings (tài khoản thường).
- **Giới hạn tần suất cơ bản** (rate limit trong bộ nhớ): đăng ký, đăng nhập, demo, tạo nội dung, sửa nội dung, đổi mật khẩu.
- **Khu vực làm việc `/app`**:
  - **Overview**: thống kê số nội dung, lượt dùng trong tháng, việc cần làm tiếp theo.
  - **Content calendar** (`/app/create`): chọn mục tiêu, nền tảng, 1–14 bài, ngày bắt đầu (tùy chọn — có thì ghi ngày thật kiểu "Mon, Dec 21") → nhận hook, caption, hashtag, ý tưởng hình ảnh, CTA, giờ đăng gợi ý. Copy từng bài hoặc copy tất cả; **sửa nội dung** trước khi đăng.
  - **Campaigns** (`/app/campaigns`): 6 kiểu chiến dịch × 3 kênh (SMS, Email, Instagram DM), kèm mẹo trước khi gửi; **sửa nội dung** trực tiếp.
  - **Library** (`/app/library`): lưu mọi nội dung đã tạo, lọc theo loại/đã dùng, tìm kiếm, copy, sửa, đánh dấu đã dùng, xoá.
  - **Salon settings** (`/app/settings`): tên tiệm, thành phố, bảng giá dịch vụ, sở trường, giọng văn, link đặt lịch, khách hàng mục tiêu, ưu đãi hiện tại; đổi mật khẩu; xem gói + giới hạn tháng; **xuất dữ liệu JSON**; **xoá tài khoản** (tắt trong demo).
- **Giới hạn theo gói**: Free 7 lượt/tháng, Starter 30, Pro 200, Demo 500 (mỗi lần tạo lịch hoặc tạo campaign tính 1 lượt, không phụ thuộc số ngày).
- **Hai chế độ viết**:
  - Chưa cấu hình gì (`AI_API_KEY` và `AI_BASE_URL` trống) → dùng **template dựng sẵn** cho tiệm nail, có ghi chú rõ là template (không giả vờ là AI).
  - Có `AI_API_KEY` (hoặc `OPENAI_API_KEY`) → gọi API tương thích OpenAI để viết nội dung theo hồ sơ tiệm; nếu lỗi hoặc trả về sai định dạng thì tự quay về template và báo cho người dùng.
  - Chỉ đặt `AI_BASE_URL` → dùng endpoint **không cần API key** (vd free tier ẩn danh của OVHcloud/Kilo); code không gửi `Authorization` khi không có key.
- **Quên mật khẩu** (`/forgot-password` → email Resend → `/reset-password`): token một lần, hết hạn 60 phút, đổi xong đăng xuất mọi phiên. Chưa cấu hình email thì báo rõ, không im lặng nuốt yêu cầu.
- **Thanh toán Stripe**: Checkout cho Starter/Pro, Billing Portal để đổi/hủy gói, webhook có kiểm chữ ký là nguồn sự thật cập nhật `users.plan` (kể cả hạ gói khi hủy). Chưa cấu hình khóa thì nút nâng cấp báo "billing chưa kết nối", không trừ tiền ai.
- **Sẵn sàng deploy**: `Dockerfile` + `docker-compose.yml` (SQLite trên volume bền), `/api/health`, security headers, CI GitHub Actions + `npm run verify` (lint/typecheck/9 unit test/build/smoke 17 check trên DB tạm).
- **Trang pháp lý & SEO**: `/privacy`, `/terms` (bản mẫu tiếng Anh, **cần luật sư rà soát** và điền tên/email/địa chỉ thật trước khi mở công khai), `robots.txt`, `sitemap.xml`, metadata/OpenGraph, favicon, trang lỗi thân thiện (`error.tsx`, `global-error.tsx`).

## Chạy thử trên máy (ổ ngoài)

Yêu cầu: Node.js **>= 22.5** (đang test với Node 26.5.0). App dùng module SQLite có sẵn của Node (`node:sqlite`) nên không cần cài cơ sở dữ liệu riêng.

```bash
cd "/Volumes/Extreme SSD/nailmuse"
npm install          # chỉ cần lần đầu (hoặc sau khi đổi máy / ổ)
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
npm run lint
npm run typecheck
```

### Lưu ý riêng với ổ ngoài exFAT

- macOS tạo file ẩn `._*` (AppleDouble) cạnh mọi file trên ổ exFAT. Đây là metadata của macOS, không phải lỗi app. Project đã cấu hình bỏ qua chúng trong `tsconfig.json` và `eslint.config.mjs`; đừng xoá thủ công vì macOS sẽ tạo lại.
- `node_modules` và `.next` nằm trên ổ ngoài; nếu rút ổ khi đang chạy server, hãy tắt server trước (`Ctrl + C`).
- Không rút ổ đột ngột khi đang ghi dữ liệu (`data/nailmuse.db`). Muốn sao lưu dữ liệu: copy thư mục `data/`.
- DB cũ được tự nâng cấp nhẹ khi khởi động (thêm cột `users.is_guest` nếu thiếu); không cần xoá DB cũ.

## Cấu hình (`.env.local`)

Tạo file `.env.local` trong `/Volumes/Extreme SSD/nailmuse` (xem mẫu ở `.env.example`):

| Biến | Ý nghĩa | Mặc định |
| --- | --- | --- |
| `AI_API_KEY` | Key của OpenAI hoặc nhà cung cấp tương thích OpenAI. Bỏ trống = chế độ template. (`OPENAI_API_KEY` cũng được chấp nhận.) | trống |
| `AI_BASE_URL` | Địa chỉ API chat completions. Chỉ đặt `AI_BASE_URL` (không cần `AI_API_KEY`) để dùng endpoint không cần key. | `https://api.openai.com/v1` |
| `AI_MODEL` | Tên model | `gpt-4o-mini` |
| `NM_DB_PATH` | Đường dẫn file SQLite | `data/nailmuse.db` |
| `NEXT_PUBLIC_APP_URL` | URL công khai của site (dùng cho metadata, sitemap, robots) | `http://localhost:3000` (hoặc `VERCEL_URL`) |
| `TRUST_PROXY` | Đặt `1` khi chạy sau reverse proxy có ghi đè `X-Forwarded-For` (Vercel tự bật qua `VERCEL=1`). Không đặt = mọi request dùng chung bucket `local` cho rate limit theo IP. | trống |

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
      library/                Thư viện nội dung
      settings/               Hồ sơ tiệm + mật khẩu + tài khoản
      error.tsx, loading.tsx
    api/
      auth/{signup,login,logout,demo}/route.ts
      generate/{calendar,campaign}/route.ts
      content/[id]/route.ts   PATCH đổi trạng thái, PUT sửa nội dung, DELETE
      profile/route.ts        PUT cập nhật hồ sơ
      account/route.ts        DELETE xoá tài khoản
      account/password/route.ts  PUT đổi mật khẩu
      export/route.ts         GET xuất JSON
  components/                 UI (AppShell, CalendarStudio, CampaignStudio, LibraryView, EditContentDialog, SettingsForm, PasswordForm, AccountPanel, DemoButton, LegalShell...)
  lib/
    db.ts                     SQLite schema + nâng cấp cột + truy vấn (node:sqlite)
    auth.ts                   scrypt, session cookie
    ai.ts                     Gọi AI tương thích OpenAI + chuẩn hoá JSON + fallback template
    templates.ts              Template lịch đăng bài & chiến dịch
    demo.ts                   Tạo workspace demo riêng + seed dữ liệu mẫu + dọn demo cũ
    ratelimit.ts              Rate limit trong bộ nhớ (fixed window)
    dates.ts                  Ngày ISO, nhãn ngày thật "Mon, Dec 21"
    site.ts                   URL công khai cho SEO
    options.ts, plans.ts, format.ts, types.ts, http.ts
docs/MARKET_NOTES.md          Ghi chú nghiên cứu đối thủ/thị trường (16/12/2026)
data/nailmuse.db              File SQLite (tự tạo khi chạy lần đầu, đã gitignore)
```

- Stack: Next.js 16.5.2 (App Router) + React 19 + TypeScript strict + Tailwind CSS 4; build bằng Turbopack.
- Font: Inter + Playfair Display tải qua `next/font/google` (cần mạng khi build lần đầu; đã build thành công, font được nhúng vào bản build).
- Bảo mật cơ bản: mọi API nội dung đều kiểm tra phiên và lọc theo `user_id` (người dùng A không xem/sửa/xoá được nội dung của người dùng B); link đặt lịch chỉ nhận `http(s)://`; mật khẩu băm scrypt có salt; cookie `httpOnly`, `sameSite=lax`, `secure` trên production; đổi mật khẩu yêu cầu mật khẩu hiện tại; tài khoản demo không đổi được mật khẩu/xoá.

## Giới hạn đã biết (đọc trước khi tính chuyện bán)

1. **Thanh toán đã nối code nhưng chưa bật.** Cần tài khoản Stripe, 2 Price ($19/$39), webhook secret và một lần test bằng thẻ test của Stripe trước khi thu tiền thật (xem `docs/LAUNCH_CHECKLIST.md`).
2. **SQLite = một instance.** Deploy bằng Docker trên VPS với volume bền là đủ cho giai đoạn đầu; Vercel/serverless hoặc chạy nhiều instance thì phải chuyển Postgres/Turso + rate limit dùng chung.
3. **Rate limit chỉ trong bộ nhớ của 1 tiến trình.** Reset khi khởi động lại server và không dùng chung giữa nhiều instance — đủ cho prototype 1 máy; khi deploy nhiều instance cần Redis/Upstash hoặc tương đương.
4. **Demo riêng theo phiên nhưng dọn theo lô.** Workspace demo cũ hơn 24 giờ bị xoá khi có người mới mở demo (không có cron chạy nền); dữ liệu demo không hiện với người khác.
5. **Chưa có xác thực email / xác nhận đăng ký** (quên mật khẩu đã có, cần cấu hình Resend). Chưa có chính sách hoàn tiền. `privacy` và `terms` là bản mẫu tiếng Anh, còn chỗ trống `[your contact email]`, `[your business name...]` và **chưa được luật sư rà soát** — không tự coi là tư vấn pháp lý.
6. **Chưa tự đăng bài** lên Instagram/TikTok/Google và chưa tự gửi SMS/Email — app viết nội dung để chủ tiệm tự copy và gửi bằng công cụ của họ. Vì vậy cũng chưa cần lưu thông tin khách hàng của tiệm.
7. **Chưa kiểm chứng thị trường.** Chưa có phỏng vấn khách hàng thật, chưa có ai trả tiền. Trước khi làm thêm tính năng, nên thử bán/cho dùng thử với 5–10 tiệm thật và đo xem họ có dùng lại và trả tiền không.
8. **AI viết có thể sai/chung chung.** Người dùng cần đọc lại trước khi đăng; các chiến dịch có nhắc không bịa giá/khuyến mãi, nhưng không có gì đảm bảo 100%. Đã test nhánh AI với endpoint miễn phí không cần key (Kilo Code gateway, model `kilo-auto/free`) — tạo calendar và campaign đều trả về `source: "ai"`. Chưa test với API key thật của provider có thu phí (OpenRouter/Groq/Gemini/Cohere).
9. **Giao diện tiếng Anh.** Nghiên cứu cho thấy nhiều chủ/tech tiệm nail là người gốc Việt — giao diện tiếng Việt + caption tiếng Anh là giả thuyết cơ hội cần phỏng vấn trước khi xây.

## Bước tiếp theo gợi ý (theo thứ tự)

1. Deploy bản Docker lên VPS + domain + HTTPS, điền khóa AI/Resend/Stripe (test mode), chạy hết `docs/LAUNCH_CHECKLIST.md`.
2. Xin phản hồi từ 5–10 chủ tiệm nail thật — ghi lại họ có dùng lại tuần thứ hai không, thích gì, thiếu gì. Xem `docs/MARKET_NOTES.md` mục 4.
3. Nếu có tín hiệu trả tiền: bật Stripe live, điền thông tin pháp lý thật + luật sư rà soát Terms/Privacy.
4. Chỉ khi có khách trả tiền mới cân nhắc tự động đăng bài / gửi SMS (cần duyệt trước khi gửi, tuân thủ SMS/TCPA) hoặc giao diện tiếng Việt.
