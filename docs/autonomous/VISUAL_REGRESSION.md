# VISUAL_REGRESSION
- Script: `npm run build && npm run visual` (tự boot prod cổng 3300, DB tạm; hoặc `BASE=http://127.0.0.1:3000 npm run visual` dùng server có sẵn).
- Phạm vi: 12 trang public chính + 8 trang app (demo login) × desktop 1440×1000 + mobile 390×844 = 40 ảnh viewport.
- Baseline: `tests/visual/baseline.json` — fingerprint 32×18 grayscale (base64) từng trang, ngưỡng lệch trung bình 7/255. PNG chụp ra thư mục `--out` (mặc định `/tmp/polisha-visual`), không commit ảnh để repo nhẹ.
- Cập nhật baseline khi đổi giao diện có chủ đích: `node scripts/visual-regression.mjs --update` rồi commit baseline mới cùng PR.
- Kiểm tra bố cục mỗi trang (exit 1 nếu lỗi): tràn ngang/h-scroll, chữ bị cắt, nhãn nav/tab/nút bị ellipsis, nút cùng hàng lệch chiều cao >6px, phần tử tương tác đè nhau, ảnh vỡ, tap target mobile <32px (link inline trong đoạn văn được miễn theo WCAG).
- Animation bị đóng băng + cuộn hết trang trước khi chụp để ảnh ổn định; cookie xoá giữa hai viewport để trang public không bị phiên demo che.
- P1-3 (2026-12-22): baseline đầu tiên ghi ở nhánh autonomous/p1-3-visual-ai-evals; lần chạy so sánh ngay sau đó: 40/40 layout=0, diff≈0. Lỗi thật đã sửa nhờ hệ này: bottom nav mobile "CampaignsReviews" dính chữ (nhãn rút gọn Send/Gửi/Nhắc lại + 10px truncate), tab ModeTabs bị ellipsis "Create from…/Seasonal co…" (nhãn xuống dòng), tap target nhỏ (EN/VI toggle, Back to home, link dashboard/settings, nút Show mật khẩu), link test booking trùng đôi ở Settings.
