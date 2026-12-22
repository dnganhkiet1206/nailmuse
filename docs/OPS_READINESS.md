# OPS_READINESS — backup/restore, alert, CAPTCHA (env-gated)

Tất cả sẵn sàng trong code, **chưa bật khóa thật**: không env = hành vi cũ.
Chỉ điền env khi deploy thật (ranh giới chủ: chưa deploy/chi tiền).

## Backup + restore drill

```bash
# Sao lưu nhất quán (VACUUM INTO) + checksum + integrity_check + retention
NM_DB_PATH=data/polisha.db BACKUP_KEEP=14 npm run backup -- backups

# Diễn tập khôi phục: kiểm checksum/integrity/FK/bảng lõi trên bản copy tạm,
# không bao giờ chạm DB thật; từ chối chạy trên đường dẫn DB live.
npm run restore-drill -- backups/polisha-<stamp>.db
```

- Lịch gợi ý khi deploy: backup hằng ngày (cron/systemd timer), copy ra
  ngoài server, restore-drill sau mỗi lần đổi quy trình backup + hằng tháng.
- Khôi phục thật là thao tác tay có chủ đích: dừng app → copy file backup
  đè `NM_DB_PATH` → mở app → kiểm `/api/health`. Script drill không làm hộ.

## Alert webhook

- Env: `ALERT_WEBHOOK_URL=https://…` (Slack/Discord/custom nhận POST JSON).
- Sự kiện hiện tại: `auto_weekly_generation_failed`. Payload:
  `{service, event, detail, at}` — không email/token/dữ liệu khách.
- Chống spam: cùng event tối đa 1 lần/15 phút/tiến trình; lỗi gửi không
  làm hỏng luồng chính. Chưa đặt env = no-op.

## CAPTCHA (Cloudflare Turnstile)

- Env server: `TURNSTILE_SECRET_KEY=…`. Đã đặt thì `POST /api/auth/signup`
  và `POST /api/waitlist` bắt buộc `captchaToken` hợp lệ — thiếu/sai/lỗi
  verify đều chặn (fail-closed). Chưa đặt = tắt, honeypot + rate limit cũ
  vẫn chạy nguyên vẹn.
- Khi bật thật: tạo Turnstile widget (miễn phí), gắn site key vào form
  signup/waitlist để lấy token gửi kèm `captchaToken`, rồi mới đặt secret.
  Đặt secret trước khi form gửi token sẽ chặn mọi signup — đúng thứ tự:
  form trước, secret sau.

## Kiểm trạng thái

`GET /api/health` với header `x-health-token: <HEALTH_TOKEN>` trả thêm
`alerts` / `captcha`: `configured` | `not-configured`. Public response
không lộ cấu hình.
