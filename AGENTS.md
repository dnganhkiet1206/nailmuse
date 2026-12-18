<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Dự án Polisha AI (prototype SaaS, kiểm thử nội bộ)

- Product: "Polisha AI — AI Marketing Assistant for Nail Salons" (Mỹ). Prototype: tạo nội dung marketing (lịch 1–14 ngày, chiến dịch SMS/Email/Instagram DM) cho chủ tiệm nail. Chưa thanh toán, chưa có khách trả tiền thật; mọi dữ liệu mẫu (Luxe Nails & Spa...) là hư cấu.
- Stack: Next.js 16.5.2 (App Router, Turbopack) + React 19 + TypeScript strict + Tailwind CSS 4 (qua `@tailwindcss/turbopack`). DB SQLite bằng module `node:sqlite` (`DatabaseSync`); AI: fetch tới API tương thích OpenAI qua `src/lib/ai.ts`.
- Nguyên tắc khi tiếp quản: tái sử dụng code hiện có; không đổi framework; không thêm dependency nếu không cần; không refactor lan man; không tự ý thay đổi database schema; không xóa chức năng đang hoạt động; không sửa production data; không commit/push/deploy. Mọi thay đổi phải có lý do và có thể kiểm chứng.
- Kiểm chứng: `npm run lint`, `npm run typecheck`, `npm run build` (Node >= 22.5). Trả lời và ghi tài liệu bằng tiếng Việt.
- Tài liệu chính: `README.md`, `PROJECT_CONTEXT.md`, `CURRENT_STATUS.md`, `TASKS.md`, `docs/MARKET_NOTES.md`.
