# Checklist pháp lý trước khi mở bán (Terms / Privacy)

Trang `/terms` và `/privacy` đã có cấu trúc sẵn. Thông tin doanh nghiệp
**không** hard-code trong code và **không** bịa: trang đọc từ biến môi
trường (site config) qua `src/lib/legal.ts`. Chưa điền biến nào thì trang
hiển thị placeholder rõ ràng song ngữ — “to be updated before paid plans
open / sẽ cập nhật trước khi mở bán” — thay vì tên/email/địa chỉ giả.

## Điền thông tin thật (bắt buộc trước khi thu tiền)

- [ ] `LEGAL_BUSINESS_NAME` — tên pháp lý đầy đủ của doanh nghiệp vận hành
      (kèm loại hình, vd “…, LLC” nếu đã đăng ký; chưa có pháp nhân thì
      chốt hình thức kinh doanh trước, đừng ghi tên chưa đăng ký).
- [ ] `LEGAL_CONTACT_EMAIL` — email liên hệ thật, có người đọc và trả lời
      được (yêu cầu quyền riêng tư, câu hỏi điều khoản gửi về đây).
      Email sai định dạng bị coi như chưa điền và vẫn hiện placeholder.
- [ ] `LEGAL_MAILING_ADDRESS` — địa chỉ thư tín thật của doanh nghiệp.
- [ ] Đặt 3 biến trên môi trường deploy (không commit giá trị thật vào repo
      nếu không muốn công khai trong git history; `.env.example` chỉ có
      tên biến).
- [ ] Mở `/terms` và `/privacy` trên bản deploy, xác nhận không còn
      placeholder “sẽ cập nhật trước khi mở bán” và link email bấm được.

## Rà soát nội dung cùng luật sư

- [ ] Luật sư rà soát toàn bộ Terms/Privacy (bản hiện tại là mẫu ngôn ngữ
      dễ hiểu, không phải tư vấn pháp lý).
- [ ] Chốt luật điều chỉnh / nơi giải quyết tranh chấp (governing law,
      venue) — hiện chưa có mục này, luật sư bổ sung theo bang đăng ký.
- [ ] Chính sách hoàn tiền/hủy gói khớp với cấu hình Stripe thật khi mở
      thanh toán (trial, gia hạn, hủy trước kỳ mới).
- [ ] Privacy khớp nhà cung cấp thật đang dùng: AI provider (tên công ty),
      Resend (email), Stripe (thanh toán), hosting — mục “Who we share it
      with” hiện ghi chung, điền tên thật khi chốt vendor.
- [ ] Thời gian lưu dữ liệu/backup ghi số ngày cụ thể khớp vận hành thật.
- [ ] Cập nhật “Last updated” (`updatedDefault` trong
      `src/lib/messages/legal.ts`) mỗi lần sửa nội dung pháp lý đáng kể,
      và thông báo cho tài khoản hiện có như Terms/Privacy đã hứa.
- [ ] Cân nhắc bản dịch tiếng Việt đầy đủ cho Terms/Privacy; hiện bản
      tiếng Anh là bản chính thức và trang có ghi chú VI nói rõ điều đó.
