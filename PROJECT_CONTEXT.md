# PROJECT_CONTEXT — NailMuse

Thời điểm: 16/12/2026. Dự án: prototype SaaS **"NailMuse — AI Marketing Assistant for Nail Salons"** (Mỹ). Mục tiêu: cho chủ tiệm nail tạo nội dung marketing (lịch 1–14 ngày đăng trên Instagram / TikTok / Facebook / Google, và các chiến dịch SMS / Email / Instagram DM) mà không cần biết marketing. Đây là prototype: chưa có thanh toán, chưa có khách trả tiền thật; mọi dữ liệu mẫu (Luxe Nails & Spa, `luxenails.example.com`...) là hư cấu.

## Stack

- Next.js 16.5.2 (App Router, build bằng Turbopack) + React 19 + TypeScript strict + Tailwind CSS 4 (qua `@tailwindcss/turbopack`).
- DB: SQLite bằng module `node:sqlite` (`DatabaseSync`); mặc định file `data/nailmuse.db` (có thể đổi bằng `NM_DB_PATH`). Có `PRAGMA journal_mode = WAL` và `PRAGMA foreign_keys = ON`; xóa user thì xóa session/profile/content theo cascade.
- AI: `src/lib/ai.ts` gọi API tương thích OpenAI (`POST {AI_BASE_URL}/chat/completions`) với biến `AI_API_KEY` (hoặc `OPENAI_API_KEY`), `AI_BASE_URL` (mặc `https://api.openai.com/v1`), `AI_MODEL` (mặc `gpt-4o-mini`). Nếu chưa cấu hình thì dùng template có notice; nếu AI lỗi hoặc trả JSON sai schema thì tự quay về template và báo notice. Nếu chỉ đặt `AI_BASE_URL` (không có key), request không gửi `Authorization` — dùng được endpoint miễn phí không cần key (vd OVH anonymous tier, Kilo Code gateway free models).
- Auth: mật khẩu băm bằng scrypt có salt (`src/lib/auth.ts`); session token được hash SHA-256 trước khi lưu trong `sessions`; cookie `nm_session` httpOnly, `sameSite=lax`, `secure` khi production.
- Rate limit: in-memory fixed window (`src/lib/ratelimit.ts`) — chỉ đúng trong 1 tiến trình. `clientIp` chỉ đọc `X-Forwarded-For` khi `VERCEL=1` hoặc `TRUST_PROXY=1`; còn lại dùng bucket `local`.

## Cấu trúc chính

```
src/
  app/                    Landing, /login, /signup, /privacy, /terms, robots.ts, sitemap.ts, icon.svg,
                          error.tsx, global-error.tsx, not-found.tsx
  app/app/                Khu vực sau đăng nhập (layout kiểm tra phiên): Overview, create (Content calendar),
                          campaigns, library, settings; error.tsx, loading.tsx
  app/api/                auth/{signup,login,logout,demo}, generate/{calendar,campaign},
                          content/[id] (PATCH/PUT/DELETE), profile (PUT), account (DELETE), account/password (PUT), export (GET)
  components/             AppShell, AuthForm, DemoButton, CalendarStudio, CampaignStudio, LibraryView,
                          EditContentDialog, SettingsForm, PasswordForm, AccountPanel, LegalShell, CopyButton, icons
  lib/                    db.ts (schema + truy vấn), auth.ts, ai.ts (gọi AI + chuẩn hoá JSON + fallback template),
                          templates.ts, demo.ts (workspace demo riêng + dọn sau 24h), ratelimit.ts, dates.ts,
                          options.ts (mục tiêu/platform/kênh hợp lệ), plans.ts (gói), format.ts, http.ts (đọc JSON, getStr),
                          site.ts (URL công khai cho SEO), types.ts
docs/                    MARKET_NOTES.md (nghiên cứu đối thủ/thị trường, 16/12/2026)
```

## API chính

- `POST /api/auth/signup` — email hợp lệ, mật khẩu 12–72 ký tự; tạo tài khoản Free; nếu có `salonName` thì tạo hồ sơ.
- `POST /api/auth/login` — kiểm tra mật khẩu scrypt.
- `POST /api/auth/logout` — hủy session.
- `POST /api/auth/demo` — tạo workspace demo riêng cho mỗi phiên (email `demo+<hex>@nailmuse.app`, `is_guest=1`), dọn workspace cũ > 24h.
- `POST /api/generate/calendar` — body: goal, platforms (ít nhất 1), days (số nguyên 1–14), startDate (ISO, tùy chọn), notes. Kiểm hạn tháng theo gói (Free 7, Starter 30, Pro 200, Demo 500); mỗi lần tạo lịch hoặc chiến dịch = 1 lượt.
- `POST /api/generate/campaign` — body: campaignType (6 loại), channel (SMS/Email/Instagram DM), offer, notes.
- `/api/content/[id]` — `PATCH` đổi trạng thái (`new`/`used`); `PUT` sửa hook/body/... (rate limit riêng); `DELETE` xoá.
- `PUT /api/profile` — cập nhật hồ sơ tiệm; bookingLink phải bắt đầu `http(s)://`; tone hợp hợp lệ.
- `PUT /api/account/password` — đổi mật khẩu (yêu cầu mật khẩu hiện tại, mới 12–72 ký tự, khác mật khẩu cũ); bị chặn cho tài khoản demo/guest.
- `DELETE /api/account` — xoá tài khoản (chặn cho guest/demo).
- `GET /api/export` — xuất hồ sơ + toàn bộ nội dung dưới dạng JSON.

Mọi route có quyền (yêu cầu session) và lọc dữ liệu theo `user_id` (user A không thấy/sửa/xoá nội dung của user B).

## Giới hạn đã biết (xem README mục "Giới hạn đã biết")

1. Chưa có thanh toán (nút nâng cấp ghi "Billing coming soon").
2. SQLite không phù hợp Vercel/serverless — cần Postgres/Turso hoặc VPS trước khi deploy thật.
3. Rate limit chỉ trong bộ nhớ của 1 tiến trình; reset khi khởi động lại server.
4. Demo tạo theo phiên nhưng dọn theo lô (24h); dữ liệu demo không hiện với người khác.
5. privacy/terms là bản mẫu tiếng Anh, cần điền thông tin doanh nghiệp + luật sư rà soát.
6. Chưa có quên mật khẩu, xác thực email, xác nhận đăng ký.
7. UI tiếng Anh (giả thuyết cơ hội: nhiều chủ/tech tiệm nail là người gốc Việt).
8. Đã test nhánh AI với endpoint miễn phí không cần key (Kilo Code gateway, model `kilo-auto/free`) — thành công cho calendar và campaign (ngày 17/12/2026). Chưa test với API key thật của provider có thu phí (OpenRouter/Groq/Gemini/Cohere).

## Chạy thử

```bash
cd "/Volumes/Extreme SSD/nailmuse"
npm install          # chỉ cần lần đầu
npm run dev          # http://localhost:3000
```

Muốn dùng AI thật: tạo `.env.local` với `AI_API_KEY` (và tùy chọn `AI_BASE_URL`, `AI_MODEL`). Không đưa `.env.local` lên mạng.
