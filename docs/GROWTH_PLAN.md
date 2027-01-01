# Polisha AI — hướng kiếm tiền (D tự nghiên cứu 20/12/2026)

## Sự thật thị trường
- Đối thủ lớn bán booking+payments+marketing gói $20–56/tháng (GlossGenius $24–28,
  Fresha $19.95 + 20% khách mới, Vagaro $24–30 + add-on). Không đấu booking/POS.
- Khách Mỹ tìm tiệm qua Google Maps top-3 + review; chủ tiệm Việt vắng đầu tuần,
  khách cũ không quay lại, không ai viết bài đều.
- Wedge của Polisha: lớp marketing cộng thêm, không thay POS/booking; giao diện
  tiếng Việt, nội dung tiếng Anh; $19 rẻ hơn một khách quay lại.

## Phễu kiếm tiền (không ads)
1. Free tools bắt Google/social: caption generator, empty-chair calculator,
   SEO pages EN/VI -> waitlist email.
2. Trial 14 ngày gói trả phí; gói năm tặng 2 tháng.
3. Kích hoạt: Create my week 1 chạm; Fill my chair; Rebook batch; Review kit.
4. Giữ chân: nhắc khách chu kỳ 2–3 tuần = thói quen tuần; nội dung sẵn sàng đăng.
5. Lan truyền: chủ tiệm giới thiệu chủ tiệm trong group Facebook nail USA
   (chỉ khi có khách thật hài lòng; không spam group).

## Thứ tự làm tiếp trong code
- Google Business Profile: đã có trong lịch tuần + free tool công khai
  `/free-google-business-profile-post-generator` (21/12/2026) bắt tìm kiếm
  chủ tiệm muốn lên Google Maps, dẫn về waitlist/trial.
- Referral give-get (21/12/2026): mời tiệm bạn, cả hai +5 lượt tạo nội dung/tháng (người mời tối đa +20, chỉ tính tiệm đã xác minh email khi Resend bật; khách demo không được).
- Email chào mừng + nhắc kích hoạt khi có Resend thật.
- Trang so sánh trung thực vs GlossGenius/Fresha/Vagaro (bắt tìm kiếm mua hàng):
  đã làm 21/12/2026 — nghiên cứu cùng ngày xác nhận nỗi đau giá thật (Fresha hết
  free: $19.95 solo/$14.95 mỗi thợ + 20% khách marketplace; Vagaro ~$30 + add-on
  text marketing từ $20; GlossGenius waitlist/forms nằm ở Gold $48–56). Ba trang
  riêng `/polisha-vs-glossgenius`, `/polisha-vs-fresha`, `/polisha-vs-vagaro`
  (dữ liệu một chỗ `src/lib/comparisons.ts`, giá Polisha lấy từ PLANS nên không
  lệch, ví dụ chi phí tính từ giá niêm yết công khai, FAQ schema, sitemap +
  llms.txt + link từ trang so sánh chung), định vị "giữ booking cũ, thêm lớp
  marketing $19 phẳng, không hoa hồng, không tính theo ghế".

## Luật "chọn thay vì gõ" (Kiệt chốt 26/12/2026)
- Người dùng chọn, không type từng chữ: mọi trường nội dung (dịch vụ, giá,
  giờ, perk, dịp, sức chứa, lý do, thế mạnh, tone/goal, ghi chú) là chip/card
  một chạm, select, stepper hoặc chọn ngày/giờ qua `ChoiceChips` +
  `src/lib/choiceOptions.ts`. Free tool mới phải dùng ngân hàng lựa chọn này,
  không thêm ô gõ nội dung.
- Chỉ định danh duy nhất còn gõ: tên tiệm/khách/thợ, email/mật khẩu, SĐT/link,
  tìm địa chỉ thật, dữ liệu dán/import, sửa nội dung đã sinh. Các ô này gập
  sau lựa chọn, không chặn kết quả.
- Mặc định an toàn: không chọn giá = không hiện giá, không chọn giờ = để
  khách reply chọn ngày, không chọn perk = không perk. Giá/giờ/perk chỉ xuất
  hiện khi chủ tiệm tự bấm chọn — đó là khẳng định của họ, app không bịa.
- Ghi chú/offer gõ tay chỉ còn là "tuỳ chỉnh" gập sau lựa chọn, không phải
  đường chính. Chip chạm tối thiểu 44px, semantics radio, VoiceOver rõ.

## Nút thắt ngoài code
Deploy + domain + khóa AI/Stripe/Resend + 5–10 tiệm thử thật. Chưa deploy theo
quyết định của Kiệt 20/12/2026; code sẵn sàng để bật trong một ngày.
- January pre-book kit (21/12/2026): nghiên cứu web/social cùng ngày cho thấy
  tháng 1 là mùa vắng thắng ở tháng 12 (pre-book khách Noel, nhắn khách quá
  hạn + khách thích giờ vắng ngày thường, 2 giờ cụ thể, không giảm giá đại trà). Đã thêm
  campaign `january_prebook` trong app + free tool công khai
  `/free-january-rebooking-text-generator` bắt chủ tiệm đang lo tháng 1,
  dẫn về waitlist/trial; mùa "January refresh" vào lịch mùa vụ.
- Valentine pre-book kit (21/12/2026): nghiên cứu web/social cùng ngày —
  tháng 2 vẫn vắng nhưng tuần 14/2 là deadline thật (regular đặt trước cuối
  tháng 1, Galentine's đặt 2 ghế, chốt lịch refresh tháng 3 tại ghế).
  Đã thêm campaign `valentine_prebook` trong app + free tool công khai
  `/free-valentine-nail-booking-text-generator`, dẫn về waitlist/trial.

- Win-back free tool (21/12/2026): nghiên cứu web/social cùng ngày — tiền
  mất thầm lặng nhất là khách trôi qua chu kỳ 2–3 tuần rồi biến mất; thắng
  bằng đúng lúc (nhắc nhẹ khi vừa quá chu kỳ, hỏi thăm ấm khi trôi 6–8
  tuần, chào lại không áp lực khi mất 3+ tháng) + 2 giờ thật, không giảm
  giá đại trà, không guilt. Đã thêm free tool evergreen
  `/free-win-back-client-text-generator` (bắt tìm kiếm quanh năm, khác
  Jan/Valentine theo mùa), phô diễn lõi trả phí rebook/win-back trong app,
  dẫn về waitlist/trial.
- Lấp lịch huỷ bằng waitlist (21/12/2026): ghế huỷ là tiền bốc hơi theo
  giờ; thắng bằng danh sách chờ ngắn nhắn khách quen trước (không blast
  toàn bộ list để tránh nhiều YES hơn ghế) + một giờ mở cụ thể + xin trả
  lời nhanh. Đã thêm free tool evergreen
  `/free-cancellation-waitlist-text-generator` (3 khoảnh khắc: vừa mở ghế,
  báo trước waitlist, last call), phô diễn campaign cancellation_fill trả
  phí trong app, dẫn về waitlist/trial.
- Năm chiến dịch tiền mới (21/12/2026): thông báo tăng giá (giữ biên lợi
  nhuận), chăm khách lần đầu
  (lần 2 biến khách lạ thành khách quen), giới thiệu thợ mới (lấp sổ lịch
  thợ). Template + luật AI chống bịa giá/tên thợ; nút nhanh trên dashboard.
- Nguyên tắc của Kiệt (21/12/2026): **không lấy tiền của khách tiệm nail
  trước** — không đặt cọc, không bán gói/membership trả trước, không bán
  gift card cho khách của tiệm. Đã gỡ campaign đặt cọc (PR #95), gói trả
  trước và gift card khỏi app/free tools. Phạm vi này chỉ áp cho khách của
  tiệm nail; khách của web (chủ tiệm trả tiền Polisha: subscription, trial
  14 ngày không trừ tiền trước, Stripe) giữ nguyên, không đụng billing web.

- Bốn chiến dịch tiền + UI mobile (21/12/2026): add-on upsell (tăng hoá đơn,
  trả tại tiệm), đổi giờ/đóng cửa & mở lại, đặt nhóm/tiệc (trả tại tiệm,
  không cọc), Mother's Day pre-book; UI landing mobile gọn header, ảnh hero
  vào màn đầu, bullet dạng chip, CTA dính chỉ hiện sau khi cuộn qua hero.
- Missed-call text-back free tool (21/12/2026): nghiên cứu web/social cùng
  ngày — lỗ hổng riêng của ngành nail là điện thoại: thợ đang làm cho khách
  nên không ai nghe máy, khách gọi không được thì đặt tiệm kế tiếp trên
  Google (khảo sát Zenoti 10/2025: 64% khách quen nail salon nói gọi điện là
  cách dễ nhất để quản lý lịch). Thắng bằng text-back trong vài phút: xin lỗi
  một câu + lý do đang phục vụ khách + một giờ trống thật + đặt bằng một
  reply/một chạm, không cọc. Đã thêm free tool evergreen
  `/free-missed-call-text-back-generator` (3 khoảnh khắc: vừa lỡ cuộc gọi,
  ngoài giờ, sáng hôm sau), dẫn về waitlist/trial.
- Appointment confirmation / chống no-show (22/12/2026): nghiên cứu
  web/social cùng ngày — tiền mất ở 3 chỗ: khách trôi chu kỳ, ghế huỷ/no-show,
  ngày vắng; nhắc xác nhận ngày trước + sáng hôm đó và đổi giờ bằng một reply
  là cách giảm no-show không cần cọc (đối thủ đẩy cọc/card-on-file, Polisha
  giữ luật không lấy tiền khách tiệm trước). Đã thêm free tool evergreen
  `/free-appointment-confirmation-text-generator` (3 khoảnh khắc: ngày trước
  xác nhận YES, sáng hôm đó nhắc nhẹ, lỡ hẹn thì kéo lại ấm áp không phí/
  không guilt) + campaign trong app `appointment_confirmation` (template +
  luật AI chống bịa giờ/dịch vụ, cấm cọc/phí no-show), dẫn về waitlist/trial.
- Birthday text free tool (22/12/2026): nghiên cứu web/social cùng ngày —
  tin sinh nhật là campaign salon được chuộc cao nhất, thắng bằng gửi
  trước 5–7 ngày (không gửi đúng ngày khi lịch đã chốt) + quà nhỏ tại ghế
  thay giảm giá đại trà + 2 giờ thật; khách sinh nhật hay rủ bạn đi cùng.
  Đã thêm free tool evergreen `/free-birthday-text-generator` (3 khoảnh
  khắc: tuần trước đặt set sinh nhật, tuần sinh nhật, chúc muộn ấm áp vẫn
  chốt ghế; quà do chủ tiệm tự ghi, không bịa giảm giá, không gift card/
  trả trước), phô diễn campaign birthday trả phí trong app, dẫn về
  waitlist/trial.
- Slow-day free tool (22/12/2026): nghiên cứu web/social cùng ngày —
  ghế trống lặp lại đúng một khối Tue–Thu trưa–chiều (bài Facebook nghề
  nails than tiệm vắng chiều thứ Ba); giảm % dạy khách cuối tuần chờ giá
  ngày vắng, thắng bằng perk giá trị thêm chỉ trong khung giờ vắng
  (accent nail, paraffin, massage tay dài hơn) + nhắn đúng khách đến
  được giờ trưa + 2 giờ thật. Đã thêm free tool evergreen
  `/free-slow-day-text-generator` (3 khoảnh khắc: khung giờ vắng, giờ
  nghỉ trưa, rủ bạn lấp 2 ghế; perk chủ tiệm tự ghi, không bịa giảm giá,
  không gói trả trước/gift card), phô diễn campaign slow_day trả phí
  trong app, dẫn về waitlist/trial.
- First-visit follow-up free tool (22/12/2026): nghiên cứu web cùng ngày —
  lần đầu là chỗ rò rỉ nhất: khách quay lại lần 2 trung bình ~45% ở tiệm
  thường, ~70% ở tiệm giỏi (Boulevard), và đến lần 2 thì thường thành khách
  quen. Thắng bằng chuỗi ngắn không giảm giá: cảm ơn + hỏi thăm ngày hôm sau
  (bắt lỗi mẻ/lo lắng trước khi thành review xấu), mời lần 2 bằng 2 giờ thật
  khi đến chu kỳ, chào ấm không guilt khi khách im lặng. Đã thêm free tool
  evergreen `/free-first-visit-follow-up-text-generator` (3 khoảnh khắc),
  phô diễn campaign first_visit_followup trả phí trong app, dẫn về
  waitlist/trial; activation source `first-visit` dẫn thẳng campaign đó.
## Kinh tế chia thợ — hàng rào biên lợi nhuận (Kiệt chốt 22/12/2026)

- Tiệm nail chia thợ/chủ thường 5/5, 6/4 hoặc 62/38. Khi giảm giá, **chủ
  chịu toàn bộ phần giảm; thợ nhận theo tổng service gốc**:
  `chủ giữ = giá gốc × (tỷ lệ chủ − %giảm)`, chưa trừ rent/supplies/phí thẻ.
- Ví dụ vé $50 giảm 20% (khách trả $40): 5/5 thợ $25 chủ còn $15; 6/4 thợ
  $30 chủ còn $10; 62/38 thợ $31 chủ còn $9. Giảm 30% ở 62/38 chủ chỉ còn
  8% giá gốc; giảm bằng tỷ lệ chủ thì chủ về 0.
- Luật sản phẩm: ưu tiên **perk chi phí thấp** (accent nail, paraffin,
  massage tay, tháo gel kèm set mới) thay giảm %; AI không tự đề xuất giảm %
  khi chủ chưa nhập, không bao giờ gợi ý >10%, chỉ dùng offer chủ nhập
  (contentGuard chặn máy: `discount-not-owner` / `discount-over-10-not-owner`).
- JoinOfferPanel hiện số thật theo giá vé + tỷ lệ chia + sàn phần chủ giữ
  (mặc định 30% giá gốc, chủ chỉnh 20/25/30/35 — chặt hơn sàn 20% vì phần
  giữ còn gánh rent/supplies/phí thẻ; giảm tối đa ở sàn 30% là 20/10/8%).
  Dưới sàn: cảnh báo đỏ + bấm xác nhận lần 2 mới lưu, không chặn cứng quyền
  chủ. Mặc định giảm lần đầu hạ 15% → 10%; placeholder offer là perk.

- Referral free tool (22/12/2026): nghiên cứu web/social cùng ngày —
  khách được giới thiệu là kênh khách mới rẻ nhất và ở lại lâu nhất
  (hỏi có hệ thống thắng truyền miệng tự phát 2–3 lần; social đầy bài
  "bring a friend, both get $10 off"), thắng bằng hỏi đúng cửa sổ khen
  ngợi 24–48 giờ sau buổi làm + quà cảm ơn hai phía + bạn nhắc tên
  người giới thiệu khi đặt lịch (hệ thống theo dõi không cần app) +
  nhắn cảm ơn ngay khi bạn đặt lịch để khép vòng. Đã thêm free tool
  evergreen `/free-referral-text-generator` (3 khoảnh khắc: hỏi ngày
  hôm sau, rủ bạn đi cùng hai ghế, cảm ơn khi bạn đã đặt; quà do chủ
  tiệm tự ghi, không bịa số tiền, không gói trả trước/gift card), phô
  diễn campaign referral trả phí trong app, dẫn về waitlist/trial.

- January Rescue activation (22/12/2026): nghiên cứu bổ sung — doanh số
  salon tháng 1 thấp hơn tháng 12 ~11,9% (KIM/PBA qua Ruta), tiền mất là
  lượt khách không xảy ra; EMS/KL nhấn chu kỳ gel 2–3 tuần, dip 3–4,
  acrylic fill 2–3, phân nhóm khách mới lễ/quá chu kỳ/60–90 ngày, perk
  giờ vắng + tính biên. Đã nối free tools thành activation trong app:
  (1) chu kỳ theo dịch vụ tự suy khi thêm/import (gel/acrylic 18d, dip
  25d, Gel-X/builder 21d, pedicure 35d, EN/VI có/không dấu, chủ sửa tay
  được); (2) panel January Rescue ở /app/rebook + thẻ dashboard: 4 nhóm
  chốt-tại-ghế/đến-kỳ/quá-kỳ/vắng-60–90, đếm khách hành động được
  (consent kênh + chưa nhắc 7 ngày), tiền "nếu đặt lịch" chỉ khi chủ đã
  nhập giá vé TB; (3) 1 chạm soạn tin cá nhân hoá tên+dịch vụ+2 giờ thật
  + perk nhỏ + STOP (không tốn lượt AI, chủ tự gửi/đánh dấu đã nhắc/đã
  đặt), perk là giảm %/$ thì cảnh báo biên thật theo marginGuard (chủ
  chịu toàn bộ, thợ ăn giá gốc, chia 5/5–6/4–62/38); (4) free tools
  January/slow-day/birthday/referral/win-back/appointment mang
  from+salon qua signup (điền sẵn tên tiệm) → welcome → thẳng danh sách
  rescue/campaign, hết nhập lại từ đầu. Không cọc/gói trả trước/gift
  card, không bịa số/khan hiếm, không gửi tự động.

- Vòng kết quả đặt lịch theo nhóm cứu lịch (22/12/2026): nghiên cứu
  web cùng ngày (Ruta/KIM-PBA: tháng 1 doanh số thấp hơn tháng 12
  ~11,9% ở salon chia thợ, tiền mất là lượt khách không xảy ra; thắng
  bằng nhắn cá nhân đúng chu kỳ + giờ thật, đếm chỉ lượt đặt thật).
  Trước đây nút "Đã đặt lịch" chỉ dời ngày khách, MoneyReport không
  biết kết quả đến từ nhóm nào nên chủ tiệm không thấy Polisha ra
  tiền ở đâu. Nay một chạm đó ghi luôn kết quả theo nhóm lúc bấm
  (chốt tại ghế/đến kỳ/quá kỳ/vắng 60–90, transaction, bấm đúp cùng
  ngày không ghi thêm) và MoneyReport hiện breakdown — đã nằm trong
  "khách quay lại", không cộng đôi doanh thu ước tính. Đây là bằng
  chứng tiền để giữ chân/trả $19: chủ thấy nhóm nào kéo khách về.
- Review ask đúng lúc + slow-day perk window (22/12/2026): (1) khách vừa
  bấm "Đã đặt lịch" từ danh sách cứu lịch (lượt đặt ghi thật, không bấm
  đúp) thì thẻ xin Google review hiện ngay — một chạm soạn tin trung thực
  EN/VI, cùng lời xin cho mọi khách (không gating, không mồi tích cực/5
  sao, không giảm giá/quà đổi review), chỉ kênh đã consent (SMS không suy
  ra email), cooldown 90 ngày/khách lưu `clients.review_asked_at` (gửi
  xong mới bắt đầu cooldown, trong cooldown server không ghi đè), chưa có
  review link thì mời tìm tên tiệm trên Google + đường thêm link Settings,
  không bịa link. (2) Khung giờ vắng Tue–Thu kế tiếp (đang trong khung thì
  hôm nay→thứ Năm, Fri–Mon thì tuần tới) gắn thẳng danh sách khách đến kỳ
  nhắn được (consent kênh + chưa nhắc 7 ngày), perk chi phí thấp mặc định
  (accent nail/paraffin/massage tay/tháo gel), 2 giờ vắng thật chủ nhập,
  một chạm soạn tin cho tối đa 10 khách; perk ghi thành giảm %/$ thì cảnh
  báo biên thật (chủ chịu toàn bộ giảm, thợ ăn giá gốc, chia
  5/5–6/4–62/38, giá vé + tỷ lệ chia chỉnh ngay tại cảnh báo). Không cọc/
  gift card/gói trả trước, không gửi tự động.
- Import consent + export round-trip & publish tại dashboard (22/12/2026):
  (1) CSV import nhận cột email + consent_sms/consent_email tách kênh kèm
  consent_*_at/consent_source (header EN/VI, token "sms consent: confirmed"
  khi dán tay); có phone/email không bao giờ tự thành opt-in, consent chung
  không rõ kênh thì giữ pending, opt-out luôn thắng cả hai chiều (file ghi
  opted_out đè confirmed đã lưu; confirmed trong file cũ không gỡ được
  opt-out đã lưu; trùng người trong cùng file thì dòng opt-out sau thắng),
  preview hiện rõ từng dòng sẽ ghi consent gì/hiệu ứng gì trước khi confirm,
  file toàn trùng vẫn áp được cập nhật consent/opt-out. Export clients CSV
  (/api/clients/export, nút ở Rebook) chống formula-injection, không token/
  mã giảm giá, nhập lại đúng file đó không mất/trùng/đổi dữ liệu (test
  round-trip DB thật). Đây là đường chuyển danh sách từ POS/booking cũ mà
  không đốt danh sách marketing hợp lệ của chủ tiệm, cũng không nhắn lậu
  người chưa đồng ý. (2) Dashboard "Ready to post" có nút Post now/Đăng ngay
  tại chỗ (1 chạm mở dialog, chọn kênh tường minh — nhiều kênh chưa chọn
  thì không tự chọn hộ, duyệt ngay tại dialog hoặc vào hàng đợi + email
  duyệt mặc định, không phản hồi không đăng); bài đã có job
  pending/approved/publishing/published hiện trạng thái thay nút đăng trùng,
  uncertain hiện "Check channel first/Kiểm tra kênh trước" dẫn vào hàng đợi
  đối soát, không retry mù; dialog nhận kết quả uncertain thì nói rõ kiểm
  tra kênh trước. EN/VI. Không deploy/khóa thật/gửi đăng thật, không cọc/
  gift card/gói trả trước.
- Price-inquiry free tool (23/12/2026): nghiên cứu web cùng ngày —
  khách hỏi giá/DM rồi im lặng là lead ấm nhất bị mất vì trả lời chậm
  (Ruta: khách hỏi giá tháng 12 im lặng là danh sách lấp ghế tháng 1;
  audit lỗ đặt lịch: trả lời DM/text chậm là lỗ hàng đầu). Thắng bằng
  tốc độ + bước tiếp cụ thể: trả lời nhanh bằng giá thật của chủ tiệm
  + 2 giờ trống thật, nhắc nhẹ ngày hôm sau, chào ấm lần cuối sau một
  tuần rồi dừng; không giảm giá, giá chỉ là số chủ tự gõ (để trống thì
  xin ảnh để báo giá đúng, không bịa số), không cọc/gói trả trước/gift
  card. Đã thêm free tool evergreen
  `/free-price-inquiry-text-generator` (3 khoảnh khắc), activation
  source `price-inquiry` dẫn về rebook, dẫn về waitlist/trial.
- Google review request free tool (23/12/2026): nghiên cứu web/social
  cùng ngày — review quyết định cuộc gọi: BrightLocal 2026 (1.002 người
  Mỹ) 47% bỏ qua tiệm dưới 20 review, 31% đòi 4.5+ sao; Local Falcon
  Q4/2025 tiệm nail trong top-3 Google Maps trung vị 274 review; social
  nghề nails đầy bài QR/xin review nhưng khách vui hiếm khi tự viết.
  Thắng bằng hỏi mọi khách như nhau (không gating), vài giờ sau buổi
  làm + link review trực tiếp của chủ tiệm, một nhắc nhẹ sau vài ngày
  rồi dừng; không giảm giá/quà đổi review, không xin 5 sao (Google/FTC
  cấm). Đã thêm free tool evergreen
  `/free-google-review-request-text-generator` (3 khoảnh khắc: cùng
  ngày, khách quen lâu năm, một nhắc nhẹ; để trống link thì mời tìm tên
  tiệm trên Google, không bịa link), activation source `review-request`
  dẫn về bộ xin review trong app, dẫn về waitlist/trial.
- Nail tech hiring post free tool (23/12/2026): nghiên cứu web/social
  cùng ngày — thiếu thợ là lo lắng số một của chủ tiệm (BLS ~201.800
  việc manicurist/pedicurist 2025, tăng 9% tới 2035, ~21.900 chỗ trống/
  năm; social đầy bài "cần thợ gấp" trong group Facebook nghề nails),
  chủ vẫn tuyển bằng hỏi quanh + đăng group + dán giấy cửa sổ, thợ
  thường chỉ biết ăn chia sau ngày thử việc. Bài được trả lời là bài
  nói 5 thứ ngay đầu: tay nghề cần, ăn chia/lương bằng số thật, lịch
  làm, thành phố, một cách liên hệ — "lương cạnh tranh" không số bị
  đọc là lương thấp. Đã thêm free tool evergreen
  `/free-nail-tech-hiring-post-generator`: một form ra 3 bài đúng kênh
  (group Facebook tiếng Việt, job board tiếng Anh đầy đủ, Instagram/
  cửa sổ ngắn); ăn chia/perk chỉ là chữ chủ tự gõ, để trống thì mời
  nhắn tin hỏi thay vì bịa số, mẫu không bao giờ nhắc tuổi/giới/quốc
  tịch/ngoại hình (EEOC cấm), luôn đòi bằng nail còn hạn, không thu
  phí vào làm. Activation source `hiring` dẫn về campaign giới thiệu
  thợ mới (`tech_spotlight`) để lấp sổ lịch thợ mới, dẫn về
  waitlist/trial. Đây là phễu bắt đúng chủ tiệm đang đau nhất: ghế
  trống vì thiếu thợ là tiền mất mỗi giờ, và tiệm vừa tuyển xong là
  tiệm cần khách cho ghế mới ngay.
- Price-increase announcement free tool (23/12/2026): nghiên cứu web
  cùng ngày — tháng 1 là mùa tăng giá và là lúc chủ tiệm sợ mất khách
  quen nhất, nhưng phản ứng thật yên hơn nhiều nếu báo trước ~4 tuần,
  khách quen nghe từ chủ trước khi đăng công khai, tin ngắn: cảm ơn +
  ngày hiệu lực + giá mới + một lý do thật + lịch đã đặt giữ giá cũ;
  xin lỗi dài dòng đọc thành phòng thủ, bất ngờ ở quầy tính tiền mới
  là thứ làm mất khách. Đã thêm free tool evergreen
  `/free-price-increase-announcement-generator` (3 khoảnh khắc: nhắn
  khách quen trước, bài đăng công khai/bảng quầy, trả lời khi khách
  phản ứng giá; giá/ngày/lý do chỉ là chữ chủ tự gõ, để trống thì
  trỏ về menu mới chứ không bịa số, không xin lỗi vì giá, không gợi
  mua gói/gift card/trả trước để "giữ giá cũ"), activation source
  `price-update` dẫn về campaign `price_increase` trong app, dẫn về
  waitlist/trial. Đây là phễu đúng mùa: chủ tiệm đang cân nhắc tăng
  giá tháng 1 là chủ tiệm đang tính biên lợi nhuận — đúng người trả
  $19 để giữ ghế đầy sau khi tăng.
- Tech-leaving retention free tool (23/12/2026): nghiên cứu web/social
  cùng ngày — khách đặt theo người, không theo tiệm; thợ nghỉ thì khách
  quen đi theo hoặc trôi mất, ví dụ ngành: thợ làm $6.000/tháng mang nửa
  sổ lịch đi là tiệm mất ~$36.000/năm, social đầy cảnh thợ tự nhắn khách
  "em không còn làm ở tiệm nữa" trước khi chủ kịp nói. Chủ mất sổ lịch
  vì im lặng. Thắng bằng tốc độ + ấm: khách quen nghe từ tiệm trước
  trong cùng tuần, chúc thợ cũ tốt lành (không nói xấu), màu/dáng/sở
  thích khách vẫn lưu ở tiệm, giới thiệu thợ thay thế bằng tên + một
  thế mạnh thật + 2 giờ trống thật, một follow-up nhẹ cho khách im
  lặng rồi dừng; tôn trọng thỏa thuận non-solicitation, hồ sơ khách giữ
  trên hệ thống tiệm không nằm điện thoại cá nhân. Đã thêm free tool
  evergreen `/free-nail-tech-leaving-text-generator` (3 khoảnh khắc:
  báo khách quen trước, giới thiệu thợ mới, một follow-up nhẹ; tên/
  thế mạnh/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung tính chứ
  không bịa người/giờ/giảm giá, không nói thợ đi đâu, không cọc/gói
  trả trước/gift card), activation source `tech-change` dẫn về campaign
  `tech_spotlight` trong app, dẫn về waitlist/trial. Đây là phễu bắt
  chủ tiệm ở khoảnh khắc đau nhất và đắt nhất: vừa mất thợ là cần giữ
  khách ngay tuần đó, đúng người trả $19 để ghế không trống.
- Bridal/group party booking free tool (23/12/2026): nghiên cứu
  web/social cùng ngày — một buổi bridal/bachelorette 5–6 người là
  khối tiền lớn nhất tiệm có thể chốt (khoảng $300–$900 trong một
  khối 2 giờ, cộng cả nhóm đăng bài tag tiệm), nhưng người tổ chức
  (thường là phù dâu chính) nhắn 3–5 tiệm cùng một buổi tối và đặt
  tiệm đầu tiên trả lời rõ sức chứa + giá mỗi người + lịch trống;
  chờ điện thoại qua quầy bận là cách mất booking. Thắng bằng trả
  lời nhanh và đủ trong một tin: ngồi cạnh nhau được bao nhiêu
  người, giá mỗi người bằng số thật, một perk cho chủ tiệc thay vì
  giảm giá mọi vé (giảm % ăn thẳng phần chủ giữ), một bước tiếp
  duy nhất (ngày + số người + dịch vụ trong một reply), mọi người
  trả tại tiệm hôm đó. Đã thêm free tool evergreen
  `/free-bridal-party-nail-booking-text-generator` (3 khoảnh khắc:
  trả lời inquiry, bài mời đặt nhóm, xác nhận số người cuối tuần
  lễ để không giữ ghế cho khách đã rút; sức chứa/dịch vụ/giá/perk/
  lịch trống chỉ là chữ chủ tự gõ, để trống thì trung tính và hứa
  xác nhận giá trong reply chứ không bịa số, không cọc/gói trả
  trước/gift card dù ngành thường đòi cọc nhóm, nhắc kiểm tra luật
  địa phương trước khi phục vụ đồ uống), activation source
  `bridal-party` dẫn về campaign `group_party` trong app, dẫn về
  waitlist/trial. Đây là phễu bắt vé lớn nhất của tiệm đúng mùa
  đính hôn lễ/Tết dương lịch, trước mùa cưới xuân.
- Holiday hours / closure free tool (23/12/2026): nghiên cứu web/social
  cùng ngày — tháng 1 vắng thắng ở tháng 12 (PBA/KIM: doanh thu tháng
  1/2026 giảm ~12% so tháng 12 ở tiệm ăn chia, do ít lượt đến chứ
  không phải giá; social đầy "POV nail tech in January"), khách quen
  bị kéo sớm dịp lễ rồi rời tiệm không hẹn lần sau là người trôi mất,
  đóng cửa không thông báo thì khách gọi tiệm kế tiếp trên Google.
  Tiệm Việt còn đóng Tết âm trong khi khách muốn set đỏ trước Tết —
  deadline thật mà phần mềm booking chung không viết hộ. Thắng bằng
  một tin rõ trước khi đóng (ngày đóng + giờ đặc biệt + ghế trống thật
  cuối cùng, deadline tự bán, không giảm giá), auto-reply ấm lúc đóng
  vẫn nhận tên/dịch vụ/ngày muốn đặt thành waitlist tuần mở lại, và
  tin mở cửa ngay sáng đầu tiên (tiệm mở lại trước gom hết fill quá
  hạn). Đã thêm free tool evergreen
  `/free-holiday-hours-text-generator` (3 khoảnh khắc: thông báo giờ
  lễ + ghế cuối, trả lời lúc đóng, mở cửa lại; dịp/ngày đóng/giờ/giờ
  mở lại chỉ là chữ chủ tự gõ, để trống thì trung tính chứ không bịa
  ngày/giờ/khan hiếm, không cọc/gói trả trước/gift card), activation
  source `holiday-hours` dẫn về campaign `hours_update` trong app,
  dẫn về waitlist/trial. Đây là phễu đúng tuần lễ: chủ tiệm đang viết
  thông báo đóng cửa là chủ tiệm đang tính lịch tháng 1 — đúng người
  trả $19 để ghế không trống sau lễ.
- Grand opening announcement free tool (23/12/2026): nghiên cứu
  web/social cùng ngày — tiệm mới mở/re-open thắng tháng đầu trước khi
  mở cửa, không phải ngày khai trương: bài "coming soon" làm tiệm quen
  mặt với khu phố (địa chỉ thật + một hình dung cụ thể về không gian/
  menu) và gom danh sách chờ, "bookings open" cho danh sách đó quyền
  chọn ghế đầu tiên với ngày/giờ/dịch vụ đã chốt, "opening week" khoe
  không gian hoàn thiện và nhắc lại địa chỉ/giờ; mỗi bài một việc, một
  bước tiếp duy nhất, đăng cùng một câu "grand opening" ba lần không
  ra lịch. Social đầy video coming-soon/walkthrough khai trương nhưng
  chủ tiệm vẫn tự viết caption. Thắng bằng perk nhỏ chủ tự chọn
  (accent nail, massage tay dài hơn) thay giảm % toàn menu — giảm %
  ăn thẳng phần chủ giữ khi thợ ăn theo tổng service gốc. Đã thêm free
  tool evergreen `/free-grand-opening-announcement-generator`
  (3 khoảnh khắc: coming soon, bookings open, opening week; ngày/địa
  chỉ/dịch vụ/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung tính
  chứ không bịa ngày/địa chỉ/giá/khan hiếm, không cọc/gói trả trước/
  gift card/founding membership, khách trả tại tiệm hôm đó),
  activation source `grand-opening` dẫn về rebook để dựng danh sách
  khách + thẻ điểm từ ngày đầu, dẫn về waitlist/trial. Đây là phễu
  bắt chủ tiệm ở khoảnh khắc chi tiền mạnh nhất: vừa ký thuê mặt bằng/
  mua lại tiệm là cần khách cho mọi ghế ngay tuần đầu — đúng người trả
  $19 để biến khách khai trương thành khách quen.
- Nail fix-it / service recovery (24/12/2026): nghiên cứu web/social cùng
  ngày — tin nhắn mọi tiệm đều nhận là ảnh móng mẻ/lift hoặc khách không
  ưng dáng; cách chủ trả lời quyết định khách quay lại hay thành review
  1 sao công khai. Thắng bằng trả lời cùng ngày + cảm ơn khách đã nói +
  xin ảnh trước khi quyết + sửa trước khi nói hoàn tiền; cửa sổ sửa miễn
  phí ghi rõ (tiệm thường đăng 3 ngày sơn thường, 5–7 ngày gel/dip/
  enhancement) để lift sớm — thường lỗi thi công — sửa free đúng màu cũ,
  còn gãy sau nhiều tuần thì báo giá sửa theo móng rõ ràng thay vì cãi
  nhau. Đã thêm free tool evergreen `/free-nail-fix-it-text-generator`
  (3 khoảnh khắc: khách vừa báo/sửa free, gãy muộn/giá sửa tử tế, bài
  đăng chính sách bảo hành; cửa sổ/giá/giờ chỉ là chữ chủ tự gõ, để trống
  thì trung tính chứ không bịa bảo hành/giá/giờ, không đổ lỗi khách,
  không gắn sửa chữa với việc sửa/xoá review, đau/đỏ/sưng thì tháo sản
  phẩm và khuyên đi bác sĩ) + campaign trong app `service_recovery`
  (template + luật AI cùng hàng rào), activation source `fix-it` dẫn
  thẳng campaign đó, dẫn về waitlist/trial. Đây là phễu giữ khách đắt
  nhất: một ghế sửa 15 phút giữ khách quen nhiều năm và chặn review xấu
  trước khi nó lên Google.
- Cancellation fill queue trong app (24/12/2026): nghiên cứu web/social
  cùng ngày — ghế huỷ sát giờ gần như không bán lại được, đối thủ
  (Perceny/Dael/Zenoti) đang bán cơ chế mời waitlist từng người một
  (người đầu nhận giữ ghế, im lặng chuyển người kế) thay blast cả
  danh sách; social đầy "POV nail tech in January" ngồi chờ khách.
  Polisha làm bản nhẹ không đổi POS ngay trong Rebook: chủ nhập một
  ghế vừa trống (giờ + dịch vụ, chữ của chủ), hàng đợi xếp tối đa 5
  khách đã consent đúng kênh + có liên hệ + đến kỳ/quá kỳ + chưa nhắc
  7 ngày, khớp dịch vụ trước rồi quá kỳ còn ấm trước khách trôi xa;
  mời một người bằng tin soạn sẵn (một giờ thật, reply YES, STOP),
  "Đã gửi" ghi mốc liên hệ + chuyển người kế, "Khách nhận ghế" ghi
  kết quả `cancellation_fill` vào MoneyReport (đã nằm trong khách
  quay lại, không cộng đôi). Không giảm giá lấp ghế (chủ chịu toàn
  bộ giảm), không cọc/gói trả trước/gift card, không gửi tự động.
  Activation free tool cancellation dẫn thẳng `/app/rebook` vào hàng
  đợi. Đây là tính năng làm được việc thật trong app — ghế huỷ là
  tiền bốc hơi theo giờ, lấp được một ghế là hơn $19/tháng.
- Lead Rescue pipeline trong app (24/12/2026): free tool price-inquiry
  soạn được tin nhưng không nhớ ai đang chờ — lead ấm nhất vẫn mất vì
  không ai nhắc lại. Nay Rebook mở đầu bằng hàng đợi việc hôm nay:
  chủ thêm lead vài giây (tên + kênh khách đã liên hệ trước
  Instagram/Facebook/SMS/gọi/Google + contact/dịch vụ/giá/giờ chữ của
  chủ), hệ thống xếp chưa-trả-lời trước rồi theo số lần nhắc/tuổi
  lead, nhịp trả lời ngay → nhắc nhẹ hôm sau → chào ấm lần cuối sau
  4 ngày, tối đa 3 lần rồi đóng hẳn. Một chạm copy tin cá nhân hoá
  (chỉ chữ chủ gõ, để trống không bịa giá/giờ/giảm giá, STOP chỉ cho
  SMS), đánh dấu đã gửi/đã đặt/không còn nhu cầu/STOP; đã đặt ghi
  `lead_rescue` vào MoneyReport (trong clientsReturned, không cộng
  đôi, bấm đúp không ghi thêm). Chống trùng người+kênh, opt-out
  vĩnh viễn (kể cả contact khớp khách đã opt-out), trần lead đang mở
  theo gói (Free 25/Starter 200/Pro 1.000), export JSON+CSV và xoá
  từng lead/xoá tài khoản. Không gửi tự động, chỉ nhắc trong kênh
  gốc, không cọc/gói trả trước/gift card. Activation price-inquiry
  dẫn thẳng `/app/rebook#lead-rescue`. Đây là vòng giữ tiền hằng
  ngày: mỗi lead hỏi giá được trả lời đúng lúc là một ghế có cơ hội
  lấp mà không tốn quảng cáo.
- Tet → Valentine double peak (24/12/2026): nghiên cứu web cùng ngày —
  tháng 2 vắng nhưng có hai deadline thật cách nhau một tuần với tiệm
  Việt ở Mỹ: Tết thứ Bảy 6/2/2027 (set đỏ/vàng, hoa mai đặt trước vài
  ngày, nhiều tiệm đóng cửa lễ) và Valentine Chủ nhật 14/2/2027 (đỉnh
  thật thứ Năm 11 – thứ Bảy 13/2, Galentine's đặt hai ghế cạnh nhau);
  phần mềm booking chung không viết cho dịp nào trong hai dịp này.
  Thắng bằng bán CẢ HAI lượt trong một reply ngay tháng 1: set Tết cho
  khách quen chọn trước, kèm giữ ghế refresh đổi màu ngắn tuần sau —
  set Tết mới một tuần tuổi chưa cần fill đầy, refresh trả tiền tại
  tiệm giữ set đẹp cho ảnh/date night thay vì để khách trôi sang tiệm
  đăng bài trước. Perk nhỏ (accent nail vàng) thay giảm % (giảm ăn
  thẳng phần chủ giữ), chữ may mắn giữ ở mức văn hoá không hứa vận.
  Đã thêm free tool `/free-tet-valentine-nail-booking-text-generator`
  (3 khoảnh khắc: Tết chọn trước, chốt hai lượt một reply, refresh
  Valentine sau Tết; thiết kế/giờ/perk chỉ là chữ chủ tự gõ, để trống
  thì trung tính chứ không bịa ngày/giờ/giá/khan hiếm, không cọc/gói
  trả trước/gift card, cả hai lượt trả tại tiệm hôm đó) + campaign
  trong app `tet_valentine` (template + luật AI cùng hàng rào),
  activation source `tet-valentine` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là góc riêng tiệm Việt mà đối thủ generic không
  có: một tin nhắn tháng 1 lấp hai đỉnh tháng 2.
- Khách lần đầu → khách quen (24/12/2026): bài học reel loyalty
  mimocards_ — khách lần đầu ưng nhưng 3 tuần sau đặt tiệm xuất hiện
  trước trên feed. Thẻ điểm nay hiện dấu tiến độ + "còn X lần ghé";
  khách đúng 1 dấu tự xếp hàng đợi nhắc refill lần hai theo chu kỳ
  dịch vụ đầu trang Nhắc lại, tin soạn sẵn kèm dấu/perk/2 giờ thật,
  chỉ khách đồng ý đúng kênh, chủ tự gửi. Đặt lịch lần hai ghi
  `first_visit_return` vào MoneyReport không cộng đôi. Kèm hiệu ứng
  thẻ kính lỏng/gradient thở/kim loại lỏng/nghiêng 3D bằng CSS thuần
  theo reel 4 skill website của tienlamseoai (React Three Fiber,
  Liquid Glass JS, Shader Gradient, Liquid Logo) — nguyên tắc, không
  thư viện nặng. Chi tiết docs/LOYALTY.md.
- Hành động trước, chữ sau (24/12/2026): Kiệt chốt web còn nhiều chữ
  ít hành động. Campaigns nay 4 việc thường gặp một chạm ra tin sẵn
  sàng copy (lấp ngày vắng, kéo khách quay lại, xin review, xử lý
  móng mẻ), 21 loại + kênh + ưu đãi/ghi chú gập vào tùy chỉnh.
  Rebook đưa hàng đợi lead lên trước form thêm, gập giờ vắng/ghế huỷ/
  QR-thẻ điểm/thao tác phụ, kênh + 2 giờ trống dùng chung, danh sách
  hiện 10 khách đầu. Dashboard bỏ hành động nhanh trùng + copy tất cả;
  Create/Library/Settings/Review/Welcome bỏ đoạn giới thiệu, gập
  tùy chỉnh và thao tác phụ. Chuẩn giữ bằng test action-first-ui:
  mỗi màn một hành động chính, chữ phụ gập hoặc xoá.
- Trang tiệm một chạm (24/12/2026, bài học reel loyalty hospitality):
  QR join nay là hub khách hàng không cần cài app — đặt lịch, dịch vụ
  & giá thật của chủ, đánh giá Google, thẻ điểm/ưu đãi, giờ mở cửa;
  chỉ hiện mục chủ đã nhập thật, link chỉ http(s). Không sao chép
  chữ/hình/brand của reel; không bịa Wi-Fi/feedback/Wallet chưa có.
- Tax-refund season upgrade (24/12/2026): cầu nối tiền sau Valentine
  tới xuân/prom — cuối tháng 2–tháng 3 tiền hoàn thuế về (IRS: đa số
  e-file refund trong 21 ngày; EITC/ACTC bị luật giữ tới giữa tháng 2,
  đa số về đầu tháng 3), khách có tiền mặt và chọn bản nâng cấp đã
  nhịn cả mùa đông: full set thay fill, deluxe pedicure, add-on nail
  art, hoặc hai ghế cùng bạn. Thắng bằng TĂNG hoá đơn thay vì giảm
  giá — giảm % ăn thẳng phần chủ giữ khi thợ chia trên tổng service
  gốc, nên khung là upgrade + perk nhỏ. Đã thêm free tool
  `/free-tax-refund-nail-upgrade-text-generator` (3 khoảnh khắc: bài
  đăng treat-yourself season, nhắn khách quen mời nâng cấp kèm 2 giờ
  thật, mời bạn hai ghế; upgrade/chênh giá/giờ/perk chỉ là chữ chủ tự
  gõ, để trống thì trung tính chứ không bịa giá/ngày/khan hiếm, không
  cọc/gói trả trước/gift card, trả tại tiệm hôm đó; chữ gửi khách
  lịch sự — không ép, không tư vấn thuế, không hứa thời điểm/số tiền
  hoàn thuế) + campaign trong app `tax_refund` (template + luật AI
  cùng hàng rào, nhóm tăng hoá đơn), activation source `tax-refund`
  dẫn thẳng campaign đó, dẫn về waitlist/trial.
- Prom season group booking (24/12/2026): nghiên cứu web/social cùng
  ngày — prom là đỉnh tiền mùa xuân sau cầu tax-refund: mở đặt lịch
  tháng 3, nhiều trường prom cùng vài cuối tuần tháng 4–5, thứ Sáu/
  thứ Bảy sát prom đầy trước; nhóm bạn đặt cùng nhau muốn ghế cạnh
  nhau, bài đăng social đầy "prom bookings open / PROM special".
  Thắng bằng trả lời nhóm nhanh: xin ảnh váy để khớp set, 2 giờ thật
  trong tuần prom (không sáng hôm prom, còn cửa sửa mẻ), xác nhận số
  người tuần trước để giữ ghế mà không lấy tiền trước, phụ huynh
  được chào đón. Đã thêm free tool
  `/free-prom-nail-booking-text-generator` (3 khoảnh khắc: bài mở đặt
  prom, trả lời inquiry nhóm, xác nhận headcount; ngày prom/look/
  giá/số người/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung tính
  chứ không bịa ngày/giá/khan hiếm, không cọc/gói trả trước/gift
  card, không nhắc rượu, không hỏi thông tin cá nhân ngoài đặt lịch)
  + campaign trong app `prom_prebook` (template + luật AI cùng hàng
  rào, nhóm lấp ghế, kênh mặc định Instagram DM), activation source
  `prom` dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu
  nối sau tax-refund tới Mother's Day/graduation: một nhóm prom là
  nhiều ghế một lượt và khách trẻ mới cho mùa hè.
- Mother's Day mom-and-me free tool (25/12/2026): nghiên cứu web/social
  cùng ngày — Mother's Day là đỉnh tháng 5 cạnh prom, promote ~3 tuần
  trước, booking ra tiền là hai ghế cạnh nhau ("book for me and my
  mom", pedicure mẹ-con) chứ không phải set lẻ; social đầy bài "Mom &
  Daughter Special" giảm %, mà giảm % ăn thẳng phần chủ giữ khi thợ
  chia trên tổng service gốc. Campaign `mothers_day_prebook` đã có
  trong app nhưng chưa có free tool bắt tìm kiếm. Đã thêm
  `/free-mothers-day-nail-booking-text-generator` (3 khoảnh khắc: bài
  mom-and-me, nhắn khách quen quyền chọn trước, tuần lễ ghế thật còn
  lại; dịch vụ/giá/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung
  tính chứ không bịa giá/giờ/khan hiếm, không gift card/cọc/gói trả
  trước dù ngành bán gift card mùa này, cả hai ghế trả tại tiệm),
  activation source `mothers-day` dẫn thẳng campaign đó, luật AI
  Mother's Day siết thêm cấm gift card/giảm đại trà, dẫn về
  waitlist/trial. Đây là cầu nối prom → Mother's Day → graduation:
  refresh cuối tháng 5 chốt tại ghế kéo khách vào mùa prom/tốt nghiệp.
- Checkout rebook script (25/12/2026): nghiên cứu web cùng ngày —
  tháng 1 doanh số salon thấp hơn tháng 12 ~8–12% (KIM/PBA) và tiền
  mất là lượt khách không xảy ra; khoảnh khắc rẻ nhất là lúc khách
  còn ở ghế đang ưng kết quả: thợ nêu thời điểm refresh theo chu kỳ
  dịch vụ (lời khuyên nghề), quầy đưa 2 lựa chọn cụ thể thay hỏi mở,
  "I'll call" thì xin phép nhắc một lần qua kênh khách chọn (consent
  nối hàng đợi rebook), chưa chắc lịch thì giữ tentative + đổi một
  reply. Trước đây January Rescue chỉ nhắn khách ĐÃ rời tiệm; chưa có
  công cụ cho khoảnh khắc tại ghế. Nay panel "Chốt lịch tại ghế"
  trong /app/rebook (1 chạm chọn dịch vụ → 5 câu EN nói nguyên văn +
  nghĩa VI, ngày đến kỳ tính từ chu kỳ gel/acrylic 18d, Gel-X 21d,
  dip 25d, pedicure 35d, sơn thường 14d; giờ trống chỉ chữ chủ gõ,
  để trống hỏi same day/time quanh ngày đến kỳ, không bịa giờ/khan
  hiếm/giảm giá/cọc) + free tool evergreen
  `/free-rebooking-script-generator` bắt tìm kiếm "rebooking script",
  activation `checkout-rebook` dẫn thẳng panel. Đây là thói quen
  hằng ngày lấp tháng 1 ngay từ tháng 12 mà không tốn quảng cáo:
  mỗi khách chốt tại ghế là một ghế tháng vắng đã có chủ.
- Graduation season family booking (25/12/2026): nghiên cứu web/social
  cùng ngày — graduation là đỉnh tháng 5–6 ngay sau prom/Mother's Day:
  ngày lễ cố định không dời được, thứ Bảy tuần lễ đầy trước, và ghế ra
  tiền hiếm khi là mình người tốt nghiệp — mẹ/chị/bạn đặt ghế cạnh để
  chụp ảnh; set màu trường, làm trước lễ 1–3 ngày (không sáng hôm lễ)
  để ảnh tươi và còn cửa sửa mẻ; social đầy flyer "grad bookings open"
  chủ tiệm tự viết. Đã thêm free tool
  `/free-graduation-nail-booking-text-generator` (3 khoảnh khắc: bài mở
  đặt lịch, trả lời gia đình, xác nhận ghế tuần lễ; ngày lễ/màu trường/
  look/giá/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung tính chứ
  không bịa ngày/trường/giá/khan hiếm, không cọc/gói trả trước/gift
  card, không nhắc rượu, cả nhà trả tại tiệm hôm đó) + campaign trong
  app `graduation_prebook` (template + luật AI cùng hàng rào, nhóm lấp
  ghế, kênh mặc định Instagram DM), activation source `graduation` dẫn
  thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối prom →
  Mother's Day → graduation → pedicure mùa hè: một lễ tốt nghiệp là
  nhiều ghế gia đình một lượt và khách mới cho mùa hè.
- Summer pedicure / sandal season (25/12/2026): nghiên cứu web/social
  cùng ngày — pedicure là đỉnh hè ngay sau graduation: mùa sandal
  (cuối tháng 3–đầu tháng 6 tùy khí hậu, Sun Belt dài hơn) cộng cửa
  du lịch Memorial Day/4/7/vacation, và pedicure quay lại chu kỳ
  2–4 tuần nên danh sách khách cũ là tài sản giá trị nhất; social
  đầy flyer "summer special/July bookings" chủ tiệm tự viết, thường
  dẫn bằng giảm %. Thắng bằng đi trước mùa 2–3 tuần, nhắn khách quen
  quyền chọn trước với 2 giờ thật, chốt CẢ HAI lượt (trước vacation
  + refresh sau khi về) trong một reply, thêm giá trị (paraffin,
  massage dài hơn, gel toes) thay giảm giá — giảm % ăn thẳng phần
  chủ giữ khi thợ chia trên tổng service gốc. Đã thêm free tool
  `/free-summer-pedicure-text-generator` (3 khoảnh khắc: bài mở mùa
  sandal, nhắn khách quen chọn trước, cặp vacation hai lượt; dịch
  vụ/giá/giờ/perk/thời điểm đi chỉ là chữ chủ tự gõ, để trống thì
  trung tính chứ không bịa giá/giờ/khan hiếm, không cọc/gói trả
  trước/gift card, không hứa hẹn y khoa — đau/đỏ/sưng thì đi bác
  sĩ) + campaign trong app `summer_pedicure` (template + luật AI
  cùng hàng rào, nhóm lấp ghế, kênh mặc định SMS), activation
  source `summer-pedicure` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối graduation → pedicure hè →
  back-to-school: một khách pedicure tháng 5 là chuỗi ghế lặp lại
  suốt mùa hè.
- Back-to-school routine reset (25/12/2026): nghiên cứu web/social cùng
  ngày — cuối tháng 8 là hõm doanh thu thứ hai sau tháng 1 (du lịch,
  logistics nhập học, mệt chi tiêu; nhịp khách quen lỏng tới sau Labor
  Day, fill móng nhạy tháng 8 nhất); social đầy flyer "back-to-school
  special" chủ tiệm tự viết dẫn bằng giảm 10–20% học sinh, mà giảm %
  ăn thẳng phần chủ giữ khi thợ chia trên tổng service gốc. Thắng bằng
  bán nhịp thường kỳ: set ngắn thực dụng chịu tuần bận, giờ ngày
  thường sau giờ học/giáo viên (ghế hay trống), mẹ-con hai ghế cạnh
  nhau, chốt luôn giờ thường kỳ tháng 9 trong một reply để nhịp không
  đứt qua hõm. Đã thêm free tool
  `/free-back-to-school-nail-text-generator` (3 khoảnh khắc: bài mở
  mùa, nhắn giáo viên/phụ huynh giờ ngày thường, cặp ngày đầu +
  tháng 9; dịch vụ/giá/thời điểm nhập học/giờ/perk chỉ là chữ chủ tự
  gõ, để trống thì trung tính chứ không bịa ngày/giá/khan hiếm, không
  giảm học sinh đại trà, không cọc/gói trả trước/gift card, trả tại
  tiệm hôm đó; học sinh có thể nhỏ tuổi — chữ chào phụ huynh, không
  hỏi thông tin cá nhân ngoài đặt lịch, không nhắc rượu) + campaign
  trong app `back_to_school` (template + luật AI cùng hàng rào, nhóm
  lấp ghế, kênh mặc định SMS), activation source `back-to-school`
  dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối
  pedicure hè → tựu trường → màu thu/Halloween: một khách chốt nhịp
  tháng 9 là chuỗi ghế thường kỳ suốt mùa thu.
- Halloween / fall nails (25/12/2026): nghiên cứu web/social cùng
  ngày — tháng 10 là tháng nail được chia sẻ nhất mùa thu: đăng mẫu
  Halloween sớm trong tháng, bài vote mẫu kéo bình luận, tiệm thắng
  bằng hai làn (spooky-cute có chủ đề + màu thu trầm cho khách không
  thích chủ đề) thay một kiểu duy nhất; social đầy flyer "October
  special" chủ tiệm tự viết dẫn bằng giảm 10–20%, mà giảm % ăn thẳng
  phần chủ giữ khi thợ chia trên tổng service gốc. Thắng bằng bài
  vote mở cuộc trò chuyện, khách quen quyền chọn trước giờ cuối tuần
  tiệc kèm ảnh trang phục/inspo để khớp set, và chốt luôn lượt refresh
  sau Halloween sang màu nâu tháng 11 trong một reply để set chủ đề
  thành ghế tháng 11 thay vì một lần rồi thôi. Đã thêm free tool
  `/free-halloween-nail-text-generator` (3 khoảnh khắc: bài vote mẫu,
  nhắn khách quen giờ cuối tuần tiệc, cặp Halloween + refresh; mẫu/
  giá/thời điểm tiệc/giờ/perk chỉ là chữ chủ tự gõ, để trống thì trung
  tính chứ không bịa ngày/giá/khan hiếm, không giảm đại trà, không
  cọc/gói trả trước/gift card, trả tại tiệm hôm đó; giữ dễ thương
  không gore, không nhắc rượu) + campaign trong app
  `halloween_prebook` (template + luật AI cùng hàng rào, nhóm lấp
  ghế, kênh mặc định Instagram DM), activation source `halloween`
  dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối
  tựu trường → Halloween → Thanksgiving/Giáng sinh: một set Halloween
  chốt kèm refresh là ghế tháng 11 đã có chủ trước mùa lễ.
- New Year's Eve nails (25/12/2026): nghiên cứu web/social cùng
  ngày — tháng 1 là mùa vắng và thắng ở tháng 12 (doanh thu salon
  tháng 1/2026 giảm 8,3% solo–11,9% commission so tháng 12 theo
  The KIM Report/PBA, mất vì lượt khách không xảy ra; social đầy
  bài "nail tech in January" ghế trống). Tuần cuối tháng 12 là cầu
  nối: set tiệc New Year's Eve là ghế đỉnh cuối cùng của năm (làn
  sparkle/chrome/đỏ trầm + neutral sạch cho khách không thích chủ
  đề), và khách ngồi ghế tuần đó đến kỳ lại sau 2–3 tuần — đúng
  đáy tháng 1. Thắng bằng bài vote mẫu trong ngày yên sau Giáng
  sinh, khách quen quyền chọn trước giờ cuối năm kèm ảnh trang
  phục/inspo khớp set, chốt luôn lượt refresh tháng 1 trong một
  reply để set tiệc thành ghế tháng 1 thay vì một lần rồi thôi;
  không giảm đại trà (khách quen không cần, giảm % ăn phần chủ).
  Đã thêm free tool `/free-new-year-nail-text-generator` (3 khoảnh
  khắc: bài vote mẫu, nhắn khách quen giờ cuối năm, cặp New Year
  + refresh tháng 1; mẫu/giá/thời điểm tiệc/giờ/perk chỉ là chữ
  chủ tự gõ, trống thì trung tính không bịa, không cọc/gói trả
  trước/gift card, trả tại tiệm hôm đó, không nhắc rượu) +
  campaign trong app `new_year_prebook` (template + luật AI cùng
  hàng rào, nhóm lấp ghế, kênh mặc định Instagram DM), activation
  source `new-year` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối Halloween/Giáng sinh → ghế cuối năm → tháng 1:
  một set tiệc chốt kèm refresh là ghế tháng vắng đã có chủ.
- Christmas pre-book (25/12/2026): nghiên cứu web/social cùng ngày —
  Thanksgiving → New Year's Eve là cửa sổ doanh thu cao nhất năm, booking
  tăng ~30–40% vì tiệc lễ/gia đình/ảnh cuối năm; lịch lễ bắt đầu leo từ
  tuần 3 tháng 10 và gấp đôi đầu tháng 11 nên tháng 12 thắng ở tháng 11;
  tuần trước Giáng sinh đầy trước (thứ Bảy đầu tiên), ngày thường đầu
  tháng 12 là ghế dễ lấy nhất; social đầy flyer "holiday prebooking
  reminder" đếm ngược + lịch slot tháng 12 chủ tiệm tự viết, thường dẫn
  bằng giảm %/gift card/cọc. Thắng bằng mở sổ lễ bằng bài vote mẫu (đỏ
  cổ điển/vàng + neutral mùa đông sạch cho khách không thích chủ đề),
  khách quen chọn trước giờ tuần Giáng sinh trước bài công khai, chốt
  CẢ HAI ghế trong một reply (refresh ngày thường đầu tháng 12 + set
  tuần Giáng sinh) để ngày vắng và tuần đỉnh đầy cùng lúc; không giảm
  đại trà (ghế đỉnh bán giá đủ, giảm % ăn phần chủ). Đã thêm free tool
  `/free-christmas-nail-booking-text-generator` (3 khoảnh khắc: bài mở
  sổ lễ vote mẫu, nhắn khách quen chọn trước, cặp đầu tháng 12 + Giáng
  sinh; mẫu/giá/thời điểm tiệc/giờ/perk chỉ là chữ chủ tự gõ, trống thì
  trung tính không bịa, không cọc/gói trả trước/gift card, trả tại tiệm
  hôm đó, không nhắc rượu) + campaign trong app `christmas_prebook`
  (template + luật AI cùng hàng rào, nhóm lấp ghế, kênh mặc định
  Instagram DM), activation source `christmas` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối Halloween → Giáng sinh → tuần
  năm mới → tháng 1: sổ lễ mở từ tháng 11 là tháng 12 đã có chủ trước
  khi đối thủ đăng flyer.
- Thanksgiving pre-book (26/12/2026): nghiên cứu web/social cùng ngày —
  thứ Hai–Tư trước Thanksgiving là những ngày đông nhất mùa thu (bữa
  gia đình, travel, ảnh dồn vào một thứ Năm; set phải xong trước khi
  nấu, gel/builder chịu nước rửa chén, cửa đẹp nhất Chủ nhật–thứ Ba);
  bảng màu thắng là ấm/trưởng thành: cranberry, espresso/nâu socola,
  tortoiseshell, cam cháy, olive, điểm vàng + làn nude sạch điểm vàng
  cho khách không thích chủ đề và mang set sang tháng 12; social đầy
  flyer "November availability" + danh sách slot tháng 11 chủ tiệm tự
  viết. Thắng bằng mở tháng 11 bằng bài vote mẫu, khách quen chọn
  trước giờ trước lễ trước bài công khai, chốt luôn ghế lễ tháng 12
  trong một reply (set Thanksgiving mọc ra đúng lúc tuần Giáng sinh
  đầy nên sổ tháng 12 có chủ từ tháng 11); không giảm đại trà (ghế
  đỉnh bán giá đủ, giảm % ăn phần chủ). Đã thêm free tool
  `/free-thanksgiving-nail-booking-text-generator` (3 khoảnh khắc: bài
  vote mẫu, nhắn khách quen chọn trước, cặp Thanksgiving + chốt tháng
  12; mẫu/giá/thời điểm travel/giờ/perk chỉ là chữ chủ tự gõ, trống
  thì trung tính không bịa, không cọc/gói trả trước/gift card, trả tại
  tiệm hôm đó, không nhắc rượu) + campaign trong app
  `thanksgiving_prebook` (template + luật AI cùng hàng rào, nhóm lấp
  ghế, kênh mặc định Instagram DM), activation source `thanksgiving`
  dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối
  Halloween → Thanksgiving → Giáng sinh: ghế tháng 12 chốt từ tháng 11
  là mùa lễ đã có chủ trước khi đối thủ đăng flyer.
- Spring break pre-book (26/12/2026): nghiên cứu web/social cùng ngày —
  Easter + spring break tháng 3–4 là đợt pedicure đầu tiên sau mùa đông
  vắng (nail du lịch + chân sẵn sàng sandal lần đầu trong năm, quảng bá
  trước 2–3 tuần; tuần ấm đầu tiên kéo nhu cầu pedicure trong 24–48 giờ,
  spring break là đỉnh phụ ngay trước cửa sổ du lịch); set đẹp nhất ở
  vài ngày cuối trước khi đi chứ không phải tuần trước, gel/dip tay +
  gel chân chịu cát/nước/gói ghém; social đầy flyer "BOOK YOUR SPRING
  BREAK NAILS"/"Books Open" chủ tiệm tự viết. Thắng bằng mở tháng 3
  bằng bài vote mẫu (pastel/màu xuân tươi + làn neutral xuân sạch cho
  khách không thích chủ đề), khách quen chọn trước giờ trước chuyến đi
  trước bài công khai, chốt luôn lượt refresh sau chuyến đi trong một
  reply (nắng/cát/nước hồ bơi bào set, ghế refresh có chủ trước khi
  khách đi); không giảm đại trà (ghế trước chuyến đi là ghế deadline,
  giảm % ăn phần chủ). Đã thêm free tool
  `/free-spring-break-nail-booking-text-generator` (3 khoảnh khắc: bài
  vote mẫu, nhắn khách quen chọn trước, cặp trước chuyến đi + refresh;
  mẫu/giá/thời điểm đi/giờ/perk chỉ là chữ chủ tự gõ, trống thì trung
  tính không bịa, không cọc/gói trả trước/gift card, trả tại tiệm hôm
  đó, khách có thể nhỏ tuổi nên chào phụ huynh/không nhắc rượu/không
  hứa hẹn y khoa) + campaign trong app `spring_break_prebook`
  (template + luật AI cùng hàng rào, nhóm lấp ghế, kênh mặc định
  Instagram DM), activation source `spring-break` dẫn thẳng campaign
  đó, dẫn về waitlist/trial. Đây là cầu nối tax-refund → spring break
  → prom: đợt pedicure đầu năm chốt kèm refresh là ghế xuân đã có chủ
  trước khi đối thủ đăng flyer.
- Fourth of July pre-book (26/12/2026): nghiên cứu web/social cùng ngày —
  tháng 7 là đỉnh Fourth of July + du lịch (set đỏ-trắng-xanh, pedicure
  bền nước đặt 1–2 ngày trước cuối tuần biển/hồ/hồ bơi, quảng bá trước
  2–3 tuần; lịch marketing chốt mở sổ giữa–cuối tháng 6); social đầy
  flyer "GET READY TO SPARKLE" chủ tiệm tự viết cuối tháng 6 và bài
  thông báo giờ mở cửa đầu tháng 7 — tiệm mở, mở ngắn giờ hay đóng cửa
  ngày lễ tự nó là thông tin khách tìm kiếm. Thắng bằng mở cuối tháng 6
  bằng bài vote mẫu (đỏ-trắng-xanh + làn neutral hè sạch cho khách
  không thích chủ đề), khách quen chọn trước giờ trước lễ kèm giờ lễ
  chủ tự gõ nói thẳng, chốt luôn lượt refresh giữa tháng 7 trong một
  reply (set lễ có ngày hết hạn sẵn, ghế refresh có chủ trước pháo
  hoa); không giảm đại trà (ghế trước lễ là ghế deadline, giảm % ăn
  phần chủ). Đã thêm free tool
  `/free-fourth-of-july-nail-booking-text-generator` (3 khoảnh khắc: bài
  vote mẫu, nhắn khách quen chọn trước + giờ lễ, cặp set lễ + refresh;
  mẫu/giá/thời điểm/giờ lễ/giờ/perk chỉ là chữ chủ tự gõ, trống thì
  trung tính không bịa mở/đóng cửa, không cọc/gói trả trước/gift card,
  trả tại tiệm hôm đó, cuối tuần gia đình nên chào gia đình/không nhắc
  rượu/không hứa hẹn y khoa) + campaign trong app
  `fourth_of_july_prebook` (template + luật AI cùng hàng rào, nhóm lấp
  ghế, kênh mặc định Instagram DM), activation source `fourth-of-july`
  dẫn thẳng campaign đó, mùa Fourth of July vào lịch mùa vụ một chạm,
  dẫn về waitlist/trial. Đây là cầu nối summer pedicure → Fourth of
  July → back-to-school: set lễ chốt kèm refresh là ghế tháng 7 đã có
  chủ trước khi đối thủ đăng flyer.
- Labor Day pre-book (26/12/2026): nghiên cứu web/social cùng ngày —
  cuối tuần Labor Day là cuối tuần cuối hè và bản lề sang thu: cuối hè
  là hõm mùa vụ, tháng 9 nhịp thường kỳ khởi động lại (lịch marketing
  chốt nhắn khách trôi qua hè + cập nhật giờ lễ trên Google); social
  đầy flyer "OPEN Labor Day" chủ tiệm tự viết cuối tháng 8 và special
  giảm 20–25% — tiệm mở, mở ngắn giờ hay đóng cửa ngày lễ tự nó là
  thông tin khách tìm kiếm, giảm đại trà là phản xạ mặc định. Thắng
  bằng mở cuối tháng 8 bằng bài vote mẫu (set hè sáng cuối cùng + làn
  màu thu đầu tiên espresso/cranberry/olive/neutral sạch), khách quen
  chọn trước giờ cuối tuần dài kèm giờ lễ chủ tự gõ nói thẳng, chốt
  luôn giờ thường kỳ tháng 9 trong một reply (set lễ thành ghế thường
  kỳ thay vì một lần rồi thôi); không giảm đại trà (ghế cuối tuần dài
  là ghế deadline, giảm % ăn phần chủ). Đã thêm free tool
  `/free-labor-day-nail-booking-text-generator` (3 khoảnh khắc: bài
  vote mẫu, nhắn khách quen chọn trước + giờ lễ, cặp set Labor Day +
  nhịp tháng 9; mẫu/giá/thời điểm/giờ lễ/giờ/perk chỉ là chữ chủ tự
  gõ, trống thì trung tính không bịa mở/đóng cửa, không cọc/gói trả
  trước/gift card, trả tại tiệm hôm đó, cuối tuần gia đình nên chào
  gia đình/không nhắc rượu/không hứa hẹn y khoa) + campaign trong app
  `labor_day_prebook` (template + luật AI cùng hàng rào, nhóm lấp
  ghế, kênh mặc định Instagram DM), activation source `labor-day`
  dẫn thẳng campaign đó, mùa Labor Day vào lịch mùa vụ một chạm, dẫn
  về waitlist/trial. Đây là cầu nối back-to-school → Labor Day →
  Halloween: ghế thường kỳ tháng 9 chốt từ cuối tuần lễ là mùa thu
  đã có chủ trước khi đối thủ đăng flyer giảm giá.
- Memorial Day pre-book (26/12/2026): nghiên cứu web/social cùng ngày —
  cuối tuần Memorial Day là mốc mở hè không chính thức, lần refresh đầu
  tiên trước đám cưới/tốt nghiệp/du lịch biển/sự kiện ngoài trời; không
  có chuẩn quốc gia cho ngày lễ — tiệm đóng, tiệm mở ngắn giờ — nên giờ
  lễ tự nó là thông tin khách tìm kiếm (hướng dẫn giờ lễ của salon +
  Google special hours). Nhu cầu pedicure tăng ngay trước các cửa sổ du
  lịch gồm cuối tuần Memorial Day, khách đặt trước 2–3 tuần. Social đầy
  flyer chủ tiệm tự viết "OPEN ON MEMORIAL DAY", "Last minute openings",
  "MEMORIAL DAY Special 15% OFF PEDICURE" — giảm % đại trà là phản xạ mặc
  định. Thắng bằng mở sổ đầu–giữa tháng 5 bằng bài vote mẫu (set hè sáng
  đầu tiên + pedicure sẵn sàng sandal, kèm làn neutral sạch cho khách
  không theo theme), khách quen chọn trước giờ cuối tuần dài kèm giờ lễ
  chủ tự gõ nói thẳng (trống thì không bịa mở/đóng cửa), chốt luôn
  refresh nhịp tháng 6/hè trong một reply (set lễ thành ghế hè thường
  kỳ); không giảm đại trà (giảm % ăn phần chủ vì thợ nhận theo tổng
  service gốc, thay bằng perk giá trị thấp). Đã thêm free tool
  `/free-memorial-day-nail-booking-text-generator` (3 khoảnh khắc: bài
  vote mẫu, nhắn khách quen chọn trước + giờ lễ, cặp set Memorial Day +
  nhịp hè; mẫu/giá/thời điểm/giờ lễ/giờ/perk chỉ là chữ chủ tự gõ, trống
  thì trung tính không bịa mở/đóng cửa, không cọc/gói trả trước/gift
  card, trả tại tiệm hôm đó, chào gia đình/không nhắc rượu/không hứa hẹn
  y khoa; Memorial Day là ngày tưởng niệm nên giọng nhẹ, tôn trọng,
  không khung tiệc/ăn mừng, không "happy Memorial Day" bán hàng) +
  campaign trong app `memorial_day_prebook` (template + luật AI cùng
  hàng rào, nhóm lấp ghế, kênh mặc định Instagram DM), activation source
  `memorial-day` dẫn thẳng campaign đó, mùa Memorial Day vào lịch mùa vụ
  một chạm, dẫn về waitlist/trial. Đây là cầu nối prom/tốt nghiệp/Ngày
  của Mẹ → Memorial Day → pedicure hè/Fourth of July: ghế hè thường kỳ
  chốt từ cuối tuần lễ là mùa hè đã có chủ trước khi đối thủ đăng flyer
  giảm giá.
- Father's Day dad-and-me pre-book (26/12/2026): nghiên cứu web/social
  cùng ngày — Ngày của Cha (Chủ nhật thứ ba tháng 6) chủ yếu do vợ/con
  gái mua, tức khách quen sẵn có của tiệm; NAILS Magazine ghi nhận tiệm
  chạy dịch vụ nam dịp Father's Day thấy khách nam tăng và tiếp tục lai
  rai quanh năm, nên lần pedicure đầu tiên của ba là một phân khúc khách
  quen mới chứ không phải ghế một lần. Social tháng 6 đầy flyer chủ tiệm
  tự viết "Father's Day Special 10% OFF", tặng manicure khi làm pedicure,
  reel về ba — phản xạ mặc định của ngành là gift card + giảm % đại trà.
  Thắng bằng đặt HAI ghế cạnh nhau (ba + con gái/vợ/con trai) trả tại
  tiệm hôm đó, kèm làn ba đi một mình cho lần pedicure/manicure đầu tiên
  (móng sạch bóng, massage lâu hơn, không mặc định sơn, không hứa hẹn y
  khoa; đau/đỏ/sưng thì đi bác sĩ): mở sổ đầu tháng 6 bằng bài đăng nhắm
  khách quen mua cho ba, khách quen chọn trước giờ cuối tuần Father's
  Day, chốt luôn lần tới/nhịp hè của ba trong một reply; không giảm đại
  trà (giảm % ăn phần chủ vì thợ nhận theo tổng service gốc, thay bằng
  perk giá trị thấp như massage lâu hơn cho ba). Đã thêm free tool
  `/free-fathers-day-nail-booking-text-generator` (3 khoảnh khắc: bài
  đăng dad-and-me hai ghế vs ba solo, nhắn khách quen chọn trước, cặp
  ghế Father's Day + lần tới của ba; dịch vụ/giá/thời điểm/giờ/perk chỉ
  là chữ chủ tự gõ, trống thì trung tính không bịa giá/ngày/giờ/khan
  hiếm, không cọc/gói trả trước/gift card, trả tại tiệm hôm đó, chào gia
  đình/tôn trọng cả cha dượng/ông, không nhắc rượu/không hứa hẹn y khoa)
  + campaign trong app `fathers_day_prebook` (template + luật AI cùng
  hàng rào, nhóm lấp ghế, kênh mặc định Instagram DM), activation source
  `fathers-day` dẫn thẳng campaign đó, mùa Father's Day vào lịch mùa vụ
  một chạm (giữa Memorial Day/tốt nghiệp và Fourth of July), dẫn về
  waitlist/trial. Đây là cầu nối tốt nghiệp/Memorial Day → Father's Day
  → Fourth of July: ghế hè của ba chốt từ cuối tuần lễ là phân khúc khách
  nam thường kỳ đã có chủ trước khi đối thủ đăng flyer giảm giá.
- Second-touch queue (26/12/2026): nghiên cứu web/social cùng ngày —
  tháng vắng thắng bằng nhắn khách quá kỳ theo thứ tự, MỘT follow-up
  cho người chưa trả lời với giờ còn trống thật rồi dừng (Ruta/AdminifAI);
  social đầy flyer "January books open" tự viết. App trước đây sau 7
  ngày đưa khách trở lại segment như chưa từng nhắn: chủ quên hẳn hoặc
  nhắc lặp vô hạn. Đã thêm hàng đợi "nhắc lại một lần rồi dừng" trong
  Rebook: khách đã đồng ý kênh, đã nhắn 7–21 ngày, chưa đặt, còn đến
  kỳ/quá kỳ ≤45 ngày, xếp quá kỳ nhất trước; tin soạn sẵn tên + dịch
  vụ + 2 giờ thật chủ chọn + lời hứa không nhắc nữa + STOP, không giảm
  giá leo thang/cọc/gift card/gói trả trước, chủ tự gửi từng người.
  Gửi xong ghi mốc `follow_up_sent_at`: mọi segment marketing + rescue
  dừng nhắc khách đó tới lần đến tiếp theo (không lần ba, bấm đúp
  không ghi đè); khách đặt lịch thì mốc xoá, chu kỳ mới tính lại.
  Đây là cầu nối rescue → ghế thật: lượt nhắn thứ hai đúng lúc cứu
  ghế tháng vắng mà không đốt niềm tin khách quen.
- Standing appointment / lịch cố định thường kỳ (26/12/2026): nghiên cứu
  web/social cùng ngày — tháng 1–2 là mùa vắng (doanh thu salon tháng
  1/2026 giảm 8,3% solo–11,9% commission so tháng 12, KIM Report/PBA;
  tiền mất là lượt khách không xảy ra), social đầy reel "nail tech in
  January" ghế trống; phần mềm booking đang bán recurring appointment
  (khách quen giữ ghế yêu thích mỗi 2–12 tuần thay vì quyết lại từng
  lượt). Checkout rebook (#179) mới chốt MỘT lượt kế tiếp; khách quen
  đặt từng lượt vẫn trôi ở tháng vắng. Đã thêm free tool
  `/free-standing-appointment-text-generator` (3 khoảnh khắc: nhắn khách
  quen chào ghế cố định, xác nhận chuỗi + lối ra dễ, bài đăng ghế cố
  định; dịch vụ/chu kỳ/giờ cố định/perk chỉ là chữ chủ tự chọn/gõ, trống
  thì trung tính không bịa giờ/chu kỳ/khan hiếm, nhắc trước mỗi lượt,
  dời/bỏ một lượt bằng một reply, không khoá chặt, không cọc/gói trả
  trước/membership/gift card/giảm đại trà, trả tại tiệm từng lượt) +
  campaign trong app `standing_appointment` (template + luật AI cùng
  hàng rào, nhóm kéo khách quay lại, kênh mặc định SMS), activation
  source `standing-appointment` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối checkout → ghế thường kỳ: quyết một
  lần, tháng vắng thừa hưởng sổ đã có chủ.
- Add-on script tại ghế (27/12/2026): nghiên cứu web/social cùng ngày —
  tăng hoá đơn trung bình là đòn nhanh nhất không cần khách mới: một câu
  hỏi add-on giữa dịch vụ (không hỏi ở quầy tính tiền), hai lựa chọn có
  giá để khách chọn CÁI NÀO chứ không phải CÓ/KHÔNG, nói giá + số phút
  trong cùng một câu, hỏi một lần kèm lối từ chối dễ (Gratsio; Zenoti
  ghi ~$872/tháng/điểm từ add-on online; add-on $10 được 1/3 khách gật
  là ~+$200/tháng ở 60 lượt). Social đầy ảnh bảng giá add-on và special
  chrome/cat-eye chủ tiệm tự đăng, nhưng không ai đưa thợ câu tiếng Anh
  để nói tại ghế — với tiệm Việt đó là rào cản thật: thợ im lặng vì sợ
  nghe như ép bán. App đã có campaign `add_on_upsell` nhưng thiếu cửa
  phễu. Đã thêm free tool `/free-nail-add-on-script-generator` (3 khoảnh
  khắc: câu thợ nói tại ghế, tin nhắn trước lượt hẹn reply 1/2 để đặt
  trước số phút thêm, bài đăng menu add-on; add-on/giá/phút/dịch vụ chỉ
  là chip chủ tự chọn, trống thì trung tính không bịa giá/phút/khan
  hiếm, không hứa hẹn y khoa, không cọc/gói trả trước/gift card/giảm đại
  trà — giảm % ăn phần chủ vì thợ nhận theo tổng service gốc, add-on
  nâng hoá đơn thay vì cắt giá, trả tại tiệm hôm đó), activation source
  `add-on` dẫn thẳng campaign `add_on_upsell`, đồng thời siết tips +
  luật AI của campaign theo chuẩn hai lựa chọn/giá+phút/hỏi một lần.
  Đây là cầu nối ghế đã đầy → hoá đơn cao hơn: mỗi lượt hẹn sẵn có đều
  là một cơ hội +$10 mà không tốn quảng cáo.
- Aftercare text/card (27/12/2026): nghiên cứu web/social cùng ngày —
  tuần đầu sau khi làm quyết định set bền bao lâu và ai trả tiền khi
  nó hỏng: mọi hướng dẫn aftercare hội tụ 5 dòng (dầu cuticle mỗi
  ngày, găng tay khi rửa/dọn, không cạy/bóc, móng không phải dụng cụ,
  cửa sổ sửa free có tên + gửi ảnh trước — Glossfolio/Nelsy: khách
  theo aftercare viết sẵn giữ set tốt hơn, ít yêu cầu sửa hơn, và
  thẻ viết sẵn là bằng chứng giấy làm cuộc nói chuyện sửa móng dễ
  thay vì cãi nhau). Social đầy carousel/card aftercare thợ tự thiết
  kế, không ai đưa chủ tiệm tin nhắn gửi ngay tối nay. Tiền mất ở
  ghế sửa free 15 phút ăn ghế trả tiền, lift bị đổ lỗi thành review
  1 sao, và ngày quay lại trong tin aftercare là mỏ neo rebook. Đã
  thêm free tool `/free-nail-aftercare-text-generator` (3 khoảnh
  khắc: tin gửi hôm nay, thẻ/bài đăng quầy, check-in nhẹ vài ngày
  sau; dịch vụ/cửa sổ sửa/nhịp quay lại/dầu chỉ là chip chủ tự
  chọn, trống thì trung tính không bịa cửa sổ/ngày/giá/bảo hành,
  đau/đỏ/sưng thì đi bác sĩ, không cọc/gói trả trước/gift card) +
  campaign trong app `aftercare` (template + luật AI cùng hàng rào,
  nhóm vận hành tiệm, kênh mặc định SMS), activation source
  `aftercare` dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là
  cầu nối ghế đã làm → ghế quay lại: set bền là khách về đúng nhịp
  thay vì ghế sửa free ăn ghế trả tiền.
- Walk-in wait capture (27/12/2026): nghiên cứu web/social cùng
  ngày — khách rẻ nhất là khách đã đứng tại quầy: nhu cầu dồn vào
  vài ngày/giờ (thứ Bảy kín, thứ Ba 1 giờ chiều trống nửa tiệm),
  khoảng trống giữa ngày bận và ghế huỷ không lấp lại rò tiền hơn
  no-show (picshaw 2026; Zenoti 2025 qua các guide salon: huỷ lịch
  16%, tiệm giỏi chốt lại 69% trước khi khách rời ghế so với trung
  bình 40%). Khách walk-in nghe "chờ khoảng 40 phút" mà không có
  lựa chọn khác sẽ sang tiệm kế tiếp trên Google và có thể thành
  khách quen của họ. Missed-call text-back cứu lỗ hổng điện thoại;
  lát này cứu lỗ hổng ngay tại cửa: báo chờ trung thực, xin số cho
  đúng một tin nhắn, cho khách đi việc gần đó, nhắn ngay khi ghế
  trống, hôm nay không mở ghế thì chốt ngày mai trong cùng luồng
  tin. Đã thêm free tool `/free-walk-in-wait-text-generator` (3
  khoảnh khắc: kịch bản tại quầy, tin nhắn ghế trống, chốt ngày
  mai; dịch vụ/thời gian chờ/giữ ghế/giờ ngày mai chỉ là chip chủ
  tự chọn, trống thì trung tính không bịa chờ/giữ ghế/giờ/giá,
  hứa đúng một tin tới số khách tự cho, không cọc/gói trả
  trước/gift card) + campaign trong app `walkin_wait` (template +
  luật AI cùng hàng rào, nhóm vận hành tiệm, kênh mặc định SMS),
  activation source `walk-in` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối khách tại cửa → ghế hôm nay/ngày
  mai: chi phí kiếm khách bằng 0, mất là mất cả vé lẫn khách quen
  tương lai vào tay tiệm bên cạnh.
- Tech call-out rescue (27/12/2026): nghiên cứu web cùng ngày —
  buổi sáng mọi chủ tiệm đều biết: thợ gọi nghỉ trước giờ mở cửa,
  cả sổ lịch 6–10 khách mang tên cô ấy. Ngày đó cứu được hay mất
  nằm ở tin nhắn đầu tiên: không nhắn khách khi chưa có lựa chọn
  thật trong cùng tin, đúng hai lựa chọn thật (thợ khác hôm nay
  hoặc giờ trống kế tiếp của thợ quen), trả lời 1 hoặc 2, xin lỗi
  một lần, không chia sẻ lý do thợ nghỉ, không tự dời lịch khi
  khách chưa trả lời — thợ lạ bất ngờ tại ghế làm mất khách hai
  lần (Curivanta guide thợ gọi nghỉ; Pronto/AI Setup For guide dời
  lịch, 12/2026). Khách không trả lời: một cuộc gọi trước giờ hẹn;
  khách huỷ: một tin sáng hôm sau với quyền chọn trước, rồi dừng.
  Tháng 1 vắng + mùa ốm đông làm lát này đúng thời điểm, nhưng
  dùng quanh năm. Đã thêm free tool
  `/free-tech-call-out-reschedule-text-generator` (3 khoảnh khắc:
  hai lựa chọn hôm nay, thợ khác cùng giờ, một follow-up nhẹ;
  dịch vụ/giờ gốc/hai lựa chọn/perk chỉ là chip chủ tự chọn, tên
  thợ là định danh gập tuỳ chọn, trống thì trung tính không bịa
  giờ/thợ/lý do/giá, không cọc/gói trả trước/gift card) +
  campaign trong app `tech_callout` (template + luật AI cùng hàng
  rào, nhóm vận hành tiệm, kênh mặc định SMS), activation source
  `tech-callout` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối buổi sáng vỡ lịch → giữ nguyên sổ lịch: mỗi khách
  giữ được là một vé không rơi sang tiệm bên cạnh đúng lúc họ cần
  nhất.
- Late-arrival rescue (27/12/2026): nghiên cứu web cùng ngày —
  một khách trễ 15 phút ép chủ chọn xấu: rút ngắn dịch vụ, đẩy
  mọi ghế sau, hoặc đuổi khách về; tiền rò ở cascade (trễ 10
  phút chồng thành 30–40 phút ở lượt thứ 4–5, chờ đợi là phàn
  nàn số một). Policy tiệm công bố hội tụ một khuôn: grace
  10–15 phút (Booksy gọi 10 phút là chuẩn tiệm nail bận, mẫu
  Square dùng 15), quá grace thì dịch vụ đơn giản hơn hoặc giờ
  mới, và policy chỉ chạy khi khách thấy TRƯỚC lúc trễ — trong
  confirmation/reminder, giọng ấm, "text us if you're running
  behind" một chạm (Lumidara; Tapenda; policy Element/The Paint
  Nail/WKY). Trong khoảnh khắc: chào ấm trước, nói kế hoạch
  không nói vấn đề, không giảng đạo, dặn lái xe an toàn. Đã
  thêm free tool `/free-late-arrival-text-generator` (3 khoảnh
  khắc: dòng policy cho confirmation/reminder, tin hai lựa chọn
  reply 1/2 khi đang trễ, kịch bản tại ghế không giảng đạo;
  grace/dịch vụ/bản đơn giản/giờ mới chỉ là chip chủ tự chọn,
  trống thì trung tính không bịa số/giờ/giá, không phí trễ/
  cọc/gói trả trước/gift card) + campaign trong app
  `late_arrival` (template + luật AI cùng hàng rào, nhóm vận
  hành tiệm, kênh mặc định SMS), activation source
  `late-arrival` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối một khách trễ → cả ngày đúng giờ: khách sau
  không phải chờ là review 5 sao và ghế quay lại được giữ.
- No-show rescue (27/12/2026): nghiên cứu web cùng ngày — đa
  số tiệm lặng lẽ chấp nhận tỷ lệ no-show 10–15% (Stylera
  07/2026; SimplyBook: salon chưa quản lý 15–25%), vé $65 thì
  3 ghế lỡ/tuần ≈ $10.000/năm từ một ghế (Fiyr 10/2026). Đòn
  cứu đa số chủ bỏ qua: nhắn lại cùng ngày, giọng ấm — khoảng
  30–40% khách lỡ một lần đặt lại khi tiệm hỏi thăm thay vì
  lặng lẽ bỏ (Stylera). Tin chạy được: hỏi khách có ổn không
  trước, không trách/giảng đạo, hai giờ thật reply 1/2; sáng
  hôm sau một lần nhắc nhẹ rồi dừng; lỡ lần hai thì ranh giới
  tử tế thay hình phạt — ghế sau xác nhận bằng reply trước
  một ngày, không xác nhận thì nhả cho waitlist. Đã thêm free
  tool `/free-no-show-text-generator` (3 khoảnh khắc trên;
  dịch vụ/hai giờ chỉ là chip chủ tự chọn, trống thì trung
  tính không bịa giờ/giá, không phí no-show/cọc/gói trả
  trước/gift card) + campaign trong app `no_show` (template +
  luật AI cùng hàng rào, nhóm vận hành tiệm, kênh mặc định
  SMS), activation source `no-show` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối ghế đã lỡ → khách
  quen quay lại: khách cảm thấy bị trách là mất luôn, khách
  được hỏi thăm là đặt lại.
- Running-behind rescue (27/12/2026): nghiên cứu web cùng
  ngày — bộ móng lố giờ là chuyện thường (tháo móng lâu hơn
  dự kiến, vẽ chi tiết, khách trước đến trễ; Adella Pasos
  12/2026). Cái làm mất khách không phải độ trễ mà là bị
  "phục kích": khách được báo trước khi ra khỏi nhà thấy
  được tôn trọng và lấy lại được thời gian, khách tới nơi
  mới biết phải chờ là người để lại review xấu (ChairCal
  08/2026; mẫu CutieCure 11/2026). Tin chạy được: gửi ngay
  khi biết, cho giờ đến mới cụ thể thay vì chỉ nói số phút
  trễ, xin lỗi một lần không giải trình dài, quá ~30 phút
  thêm lối thoát thật — đến muộn hơn hoặc dời lịch, reply
  1/2; sau khi khách đã chờ, một tin cảm ơn chốt ghế lần
  sau. Đã thêm free tool
  `/free-running-behind-text-generator` (3 khoảnh khắc trên;
  độ trễ/dịch vụ/giờ gốc/giờ mới/giờ thay thế/perk chỉ là
  chip chủ tự chọn, trống thì trung tính không bịa phút/
  giờ/giá, không cọc/gói trả trước/gift card) + campaign
  trong app `running_behind` (template + luật AI cùng hàng
  rào, nhóm vận hành tiệm, kênh mặc định SMS), activation
  source `running-behind` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối một ngày chạy trễ → khách
  quen ở lại và review được giữ: ghế vẫn đầy, chỉ là khách
  chờ ở nơi họ chọn thay vì sảnh tiệm.
- Double-booked rescue (28/12/2026): nghiên cứu web cùng
  ngày — tiền tiệm mất ở ghế trống giữa ngày, khách trôi
  lặng lẽ và huỷ không được lấp lại (tổng hợp 12/2026);
  trong chuỗi cứu lịch hôm nay (#198 thợ nghỉ, #199 khách
  trễ, #200 no-show, #201 tiệm chạy trễ) còn thiếu ca chủ
  tiệm sợ nhất: hai khách một ghế. Cái làm mất khách không
  phải lỗi trùng lịch mà là cảm giác bị gạt sang một bên —
  khách nhận "phán quyết" để lại review xấu và không quay
  lại, khách được thành thật + có lựa chọn thì ở lại. Tin
  chạy được: nhận lỗi một câu rõ ràng, không đổ cho khách
  kia/app/quầy lễ tân, đưa hai lựa chọn thật — giữ hôm nay
  với thợ khác hoặc ưu tiên giờ đẹp giữ riêng — reply 1/2;
  phát hiện trước khi khách tới thì cứu cả chuyến đi, sau
  đó một tin bù đắp chốt ghế lần sau ở lượt chọn đầu tiên.
  Đã thêm free tool `/free-double-booked-text-generator`
  (3 khoảnh khắc trên; dịch vụ/giờ gốc/giờ ưu tiên/perk chỉ
  là chip chủ tự chọn, tên thợ thay thế là định danh gập
  tuỳ chọn, trống thì trung tính không bịa tên/giờ/giá,
  không cọc/gói trả trước/gift card) + campaign trong app
  `double_booked` (template + luật AI cùng hàng rào, nhóm
  vận hành tiệm, kênh mặc định SMS), activation source
  `double-booked` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối ngày lịch tệ nhất → giữ
  cả hai khách: một ghế trùng không còn nghĩa là mất một
  khách quen kèm review xấu.
- Weather closure rescue (28/12/2026): nghiên cứu web cùng
  ngày — một cơn bão mùa đông đặt cả sổ lịch một ngày vào
  thế nguy, và thiệt hại lan dây chuyền: lượt fill bị dời
  trượt khỏi cửa sổ 2–3 tuần, rơi vào tuần đã đầy, rồi lặng
  lẽ không bao giờ đặt lại (playbook snow day cho chủ salon
  12/2026; policy thời tiết của tiệm nail công bố theo cấp
  cảnh báo tuyết). Cái cứu sổ lịch không phải quyết định
  đóng cửa mà là tin nhắn: báo trước tối hôm trước khi dự
  báo xấu, một lời chốt rõ ràng sáng sớm (không phải chuỗi
  "có thể"), an toàn trước bằng lời thẳng — đừng lái xe khi
  đường không an toàn — và hai giờ bù thật trong cùng tin,
  reply 1/2, khách bị bão dời được chọn trước theo thứ tự
  đặt gốc. "Cứ nhắn giờ nào hợp" là mất cả ngày; hai giờ cụ
  thể bấm một chạm là giữ được. Mở lại thì một tin ấm cho
  khách bị dời chọn trước, khép vòng trước tiệm bên cạnh.
  Đã thêm free tool `/free-weather-closure-text-generator`
  (3 khoảnh khắc: báo trước tối nay, đóng hôm nay hai giờ
  bù, mở lại chọn trước; thời tiết/dịch vụ/giờ gốc/hai giờ
  bù/perk chỉ là chip chủ tự chọn, trống thì trung tính
  không bịa dự báo/giờ/giá, không cọc/gói trả trước/gift
  card) + campaign trong app `weather_closure` (template +
  luật AI cùng hàng rào, nhóm vận hành tiệm, kênh mặc định
  SMS), activation source `weather-closure` dẫn thẳng
  campaign đó, dẫn về waitlist/trial. Đây là cầu nối ngày
  bão → tuần vẫn đầy: đóng một ngày vì an toàn không còn
  nghĩa là mất cả tuần khách quen.
- Fully booked capture (28/12/2026): nghiên cứu web/social
  cùng ngày — câu "sorry, we're full" mơ hồ đẩy khách sang
  tên tiệm kế tiếp trên Google; tiệm trả lời kèm giờ thật
  trước thường thắng lịch (playbook fully-booked cho salon
  12/2026; hướng dẫn chuyển đổi walk-in: không bao giờ tiễn
  khách chỉ bằng một lời từ chối, mời sáng mai và giữ ghế
  ngay). Cái giữ khách không phải bài xin lỗi: cảm ơn đã
  chọn tiệm, nói thẳng quãng nào đã đầy, đưa hai giờ trống
  thật kế tiếp trong cùng tin (reply 1/2), nói rõ giữ ghế
  tới khi nào, chốt lịch chắc chắn ngay rồi đôn lên trước
  nếu có ghế trống; danh sách chờ huỷ chỉ khi chủ thật sự
  vận hành. Khác walk-in wait (khách chờ hôm nay) và
  cancellation fill (ghế vừa trống): đây là khoảnh khắc từ
  chối khách — nhu cầu đã chứng minh, một tin tốt biến nó
  thành sổ lịch ngày mai. Đã thêm free tool
  `/free-fully-booked-text-generator` (3 khoảnh khắc: đầy
  hôm nay hai giờ kế tiếp, kín lịch giữ ghế, không ngày nào
  hợp thì danh sách chờ huỷ; quãng đầy/dịch vụ/hai giờ/giữ
  ghế chỉ là chip chủ tự chọn, trống thì trung tính không
  bịa giờ/giá/danh sách chờ, không cọc/gói trả trước/gift
  card, không giảm giá vì đông khách) + campaign trong app
  `fully_booked` (template + luật AI cùng hàng rào, nhóm
  vận hành tiệm, kênh mặc định SMS), activation source
  `fully-booked` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối thứ Bảy kín lịch → sổ lịch
  tuần sau vẫn đầy: đầy hôm nay nghĩa là kín ngày mai,
  không phải mất khách vào tiệm bên cạnh.
- Tech vacation capture (28/12/2026): nghiên cứu web/social
  cùng ngày — thợ nghỉ dài về quê (đặc biệt quanh Tết, vài
  tuần tới một tháng) đặt mọi khách quen vào giữa khoảng
  trống đúng chu kỳ fill 2–3 tuần; khách không nghe gì sẽ
  lặng lẽ đặt tiệm kế tiếp và một phần không quay lại, còn
  quay lại hay không nằm ở tin nhắn trước khi thợ đi
  (playbook nghỉ phép cho beauty pro solo 12/2026; guide
  salon: báo trước 3–6 tuần, tin kết bằng lựa chọn thì được
  trả lời, tin chỉ thông báo thì bị đọc rồi quên; thợ cover
  có tên kèm ghi chú của thợ chính, tuần đầu về mở cho khách
  quen trước). Social đầy thợ tự làm bài thông báo nghỉ +
  đẩy pre-book bằng tay — nhu cầu thật, đang làm thủ công.
  Khác tech call-out (đột xuất cùng ngày) và holiday hours
  (tiệm đóng): đây là một thợ vắng nhiều tuần, tiệm vẫn mở.
  Đã thêm free tool `/free-nail-tech-vacation-text-generator`
  (3 khoảnh khắc: báo trước hai lựa chọn trước-khi-đi/tuần-
  đầu-về reply 1/2, ghế cuối trước chuyến đi, thợ về khách
  quen chọn trước không guilt; độ dài nghỉ/dịch vụ/hai giờ/
  kế hoạch cover chỉ là chip chủ tự chọn, tên thợ + thợ cover
  là định danh gập tuỳ chọn, trống thì trung tính không bịa
  ngày/tên/lý do đi/giá, không cọc/gói trả trước/gift card)
  + campaign trong app `tech_vacation` (template + luật AI
  cùng hàng rào, nhóm vận hành tiệm, kênh mặc định SMS),
  activation source `tech-vacation` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối chuyến đi dài → sổ
  lịch vẫn đầy khi thợ về: nghỉ một tháng không còn nghĩa là
  mất một phần khách quen vào tiệm bên cạnh.
- Tech departure rescue (28/12/2026): nghiên cứu web/social
  cùng ngày — thợ nghỉ việc hẳn là ca mất tiền lớn nhất của
  tiệm: khách quen theo người nhớ màu/dáng/chu kỳ của họ, và
  đối thủ trực tiếp Benadep vừa đăng đúng playbook này
  26/12/2026 (chạm khách của thợ trong 48 giờ đầu trước khi
  họ tự đi tìm thợ, khách đã đặt lịch 2 tuần tới trước, giới
  thiệu một thợ khác có tên, giữ đúng set quen thuộc); guide
  salon 12/2026 cùng một công thức: ngắn, ấm, thành thật,
  không chê thợ cũ, không nói lý do/đi đâu, thợ mới có tên
  kèm ghi chú đã lưu. Khách nói sẽ theo thợ ruột nhưng chỉ
  một phần thật sự đi — phần tiệm chạm trước, cầm sẵn ghi
  chú, là phần ở lại. Khác tech vacation (thợ sẽ về) và tech
  call-out (nghỉ hôm nay): đây là thợ đi hẳn, sổ lịch phải
  ở lại. Đã thêm free tool
  `/free-nail-tech-left-text-generator` (3 khoảnh khắc: đã
  đặt lịch sớm giữ ghế reply 1/2, khách quen trong 48 giờ
  gặp thợ mới, khách lặng đi cửa vẫn mở không guilt; dịch
  vụ/hai giờ/ghi chú đã lưu/độ hợp thợ mới chỉ là chip chủ
  tự chọn, tên thợ cũ + thợ mới là định danh gập tuỳ chọn,
  trống thì trung tính không bịa tên/ghi chú/lý do/điểm đến/
  giá, không cọc/gói trả trước/gift card) + campaign trong
  app `tech_departure` (template + luật AI cùng hàng rào,
  nhóm vận hành tiệm, kênh mặc định SMS), activation source
  `tech-departure` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối thợ nghỉ việc → sổ lịch ở
  lại với tiệm: mất một thợ không còn nghĩa là mất cả bàn
  khách quen của cô ấy.
- Salon move rescue (28/12/2026): nghiên cứu web cùng
  ngày — tiệm dời địa điểm là ca mất khách quen âm thầm
  nhất: khách tới cửa khoá mới biết tiệm đã đi thì đặt
  tiệm bên cạnh ngay hôm đó. Guide dời tiệm/thông báo thay
  đổi 12/2026 cùng một công thức ba chạm: báo trước 2–3
  tuần kèm ngày + địa chỉ mới, một tin quanh ngày cuối ở
  chỗ cũ, tin ngày mở chỗ mới kèm đậu xe/lối vào; khách
  đã đặt tuần đầu nhận nhắc lịch hẹn ở địa điểm mới, cùng
  giờ. Ba sự thật gánh tin nhắn — đang dời, ở đâu khi nào,
  đặt ghế tiếp theo thế nào — cộng một câu đậu xe cứu mười
  cuộc gọi hỏi đường; báo muộn nghe như khẩn cấp, báo sớm
  nghe như khai trương. Khác grand opening (tiệm mới), tech
  departure (một người đi) và hours update (cùng cửa, giờ
  mới): đây là cả sổ lịch đổi cửa. Đã thêm free tool
  `/free-salon-moving-text-generator` (3 khoảnh khắc: báo
  trước, ngày cuối chỗ cũ, nhà mới ghế đầu; thời điểm/
  khoảng cách/đậu xe/dịch vụ/hai giờ chỉ là chip chủ tự
  chọn, địa chỉ mới là định danh gập tuỳ chọn, trống thì
  trung tính không bịa địa chỉ/ngày/khoảng cách/giá,
  không cọc/gói trả trước/gift card) + campaign trong app
  `salon_move` (template + luật AI cùng hàng rào, nhóm vận
  hành tiệm, kênh mặc định SMS), activation source
  `salon-move` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối dời tiệm → khách quen đi theo: cửa mới,
  khách quen vẫn nguyên.
- Hours change rescue (28/12/2026): nghiên cứu web/social
  cùng ngày — 1/1 là mốc tiệm reset lịch: social cuối tháng
  12 đầy bài thông báo giờ mới hiệu lực 1/1 (cắt ngày cho
  gia đình, đóng một ngày trong tuần, mở muộn buổi tối);
  guide giờ mới 12/2026 cùng một công thức ba chạm: báo
  trước 1–2 tuần, nhắc ngày trước, đăng lại ngày đầu; nêu
  ngày bắt đầu + đúng cái gì thay đổi vì khách quen thuộc
  giờ cũ và sẽ đoán phần thiếu; cập nhật giờ Google/Facebook
  đúng ngày đổi vì bài đăng không đổi giờ Google hiện. Tiền
  chạy hai chiều: giờ mở thêm là ghế mới nằm trống tới khi
  khách quen nghe tin, còn cắt ngày/đóng sớm âm thầm xoá
  ghế quen của khách — cô ấy không phàn nàn, cô ấy đặt tiệm
  giờ còn hợp. Khác holiday hours (đóng tạm), salon move
  (đổi cửa) và tech vacation (một người vắng): cùng cửa,
  cùng đội, nhịp tuần mới. Đã thêm free tool
  `/free-salon-hours-change-text-generator` (3 khoảnh khắc:
  thêm giờ lấp ghế mới, bớt giờ dời ghế quen sang hai giờ
  gần nhất, nhắc tuần đầu; cái gì đổi/khi nào bắt đầu/lịch
  đã đặt ra sao chỉ là chip chủ tự chọn, trống thì trung
  tính không bịa ngày/giờ/giá/lời hứa lịch đã đặt, không
  cọc/gói trả trước/gift card) + nâng campaign sẵn có
  `hours_update` (fallback + tips ba chạm + luật AI cùng
  hàng rào, reply 1/2 hai giờ thật trong giờ mới) thay vì
  đẻ campaign trùng, activation source `hours-change` dẫn
  thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối
  đổi giờ đầu năm → sổ lịch nguyên vẹn: giờ mới có khách,
  khách quen không lặng lẽ rời đi.
- New tech welcome (28/12/2026): nghiên cứu web/social cùng
  ngày — sổ lịch trống của thợ mới là chi phí ẩn của tuyển
  dụng; guide 11–12/2026 (Rezzy, Zyna, Kalanto) cùng công
  thức: chỉ thông báo khi cô ấy đặt lịch được thật, nêu tên
  + việc cô ấy giỏi nhất + khi nào sổ mở, kết bằng một bước
  đặt lịch; khách quen nghe trước (waitlist, người hay xin
  giờ sớm, khách của thợ kín lịch), giới thiệu ngắn ấm hơn
  tiểu sử dài, perk chi phí thấp hơn giảm giá (giảm giá dạy
  khách định giá cô ấy bằng nửa giá, và phần giảm chủ chịu
  toàn bộ); một nhắc lại sau một tuần chỉ khi còn ghế trống.
  Khác hiring (tuyển cô ấy), tech departure (cô ấy rời đi)
  và tech vacation (cô ấy vắng): một ghế mới phải đầy trong
  hai tuần đầu, không thì chủ trả tiền giờ trống và cô ấy
  lặng lẽ bỏ đi. Đã thêm free tool
  `/free-new-nail-tech-welcome-text-generator` (3 khoảnh
  khắc: gặp cô ấy khách quen nghe trước, chuyên môn khớp
  đúng khách, còn ghế trống nhắc nhẹ một lần; tên/chuyên
  môn/ngày mở sổ/perk chỉ là lựa chọn của chủ, trống thì
  trung tính không bịa người/chứng chỉ/ngày/giờ/giá, không
  cọc/gói trả trước/gift card) + nâng campaign sẵn có
  `tech_spotlight` (fallback + tips ba chạm + luật AI cùng
  hàng rào, reply 1/2 hai ghế thật) thay vì đẻ campaign
  trùng, activation source `new-tech` dẫn thẳng campaign
  đó, dẫn về waitlist/trial. Đây là cầu nối tuyển được thợ
  → ghế đầy hai tuần đầu: thợ ở lại, chủ không trả tiền
  giờ trống.
- New service launch (29/12/2026): nghiên cứu web/social
  cùng ngày — chủ tiệm thêm dịch vụ giá vé cao (Gel-X,
  builder/structured gel, deluxe pedicure, nail art) rồi
  đăng Instagram một lần và nhận khách nhỏ giọt; social chỉ
  chạm một phần người theo dõi, bảng hiệu cửa sổ chỉ chạm
  người đã ở trong tiệm (ThatBusy, cập nhật ~11/2026).
  Guide ra mắt (MenuHoster) cùng công thức: 2–4 tuần tạo
  chờ đợi, cập nhật menu trước, khách hiện có là khán giả
  ấm nhất, nhắn/email trực tiếp tới danh sách khách, một
  lần nhắc lại. Tháng 1 là quãng chậm nhất (KIM/PBA: doanh
  thu 01/2026 −11,9% so với 12/2025 ở tiệm chia hoa hồng)
  nên dịch vụ mới giá vé cao bán cho khách quen nâng vé mà
  không giảm giá — giảm % ra mắt chủ chịu toàn bộ vì thợ
  nhận theo tổng service gốc (chia 5/5, 6/4, 62/38), perk
  chi phí thấp thắng. Khác add-on tại ghế (bán thêm trong
  buổi hẹn) và new tech welcome (một con người): một món
  mới trên menu phải đầy những tuần đầu từ chính khách cũ.
  Đã thêm free tool
  `/free-new-nail-service-launch-text-generator` (3 khoảnh
  khắc: khách quen nghe trước khi đăng công khai, khớp
  đúng khách có vấn đề đó, còn ghế nhắc nhẹ một lần; dịch
  vụ/vấn đề/thời điểm ra mắt/perk chỉ là lựa chọn chip của
  chủ, trống thì trung tính không bịa lợi ích/giá/ngày/
  giờ/chứng chỉ/y tế, không cọc/gói trả trước/gift card)
  + nâng campaign sẵn có `add_on_upsell` (fallback + tips
  ba chạm + luật AI cùng hàng rào, reply 1/2 hai ghế thật)
  thay vì đẻ campaign trùng, activation source
  `new-service` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối thêm món mới → vé cao hơn
  từ khách quen: menu mới có khách ngay tuần đầu, không
  cần giảm giá.
- Price-hold reply (29/12/2026): nghiên cứu web/social cùng
  ngày — DM đòi giảm giá là nỗi đau hằng ngày: social tuần
  này có thợ than khách mới vẫn đòi bớt dù full set $55 đã
  kèm art (Facebook 28/12/2026); guide salon cập nhật
  12/2026 cùng một công thức trả lời: ngắn, không xin lỗi,
  một giá cho mọi khách, nêu cái đã gồm trong giá, đổi
  giảm giá lấy một lựa chọn khác — set đơn giản hơn, ghế
  giờ vắng, quyền chọn trước tuần bận cho khách quen,
  hoặc perk chi phí thấp. Mặc cả theo % dạy khách mặc cả
  mọi lần ghé, và giá riêng cho một khách hiếm khi dừng ở
  một khách. Với tiệm ăn chia, thợ nhận theo tổng service
  gốc (5/5, 6/4, 62/38) nên mỗi đồng giảm ăn trọn phần
  chủ giữ — giữ giá mà không mất khách là biên thuần.
  Khác price-inquiry (báo giá lần đầu) và price-increase
  (thông báo menu mới): đây là lúc khách ép giá sau khi đã
  báo. Đã thêm free tool
  `/free-discount-request-text-generator` (3 khoảnh khắc:
  chỗ khác rẻ hơn, khách quen/bạn bè xin giá riêng, ngân
  sách chật; dịch vụ/cái đã gồm/set đơn giản hơn/perk chỉ
  là chip chủ tự chọn, trống thì trung tính không bịa
  giá/cái đã gồm/giờ, không khớp giá đối thủ, không cọc/
  gói trả trước/gift card) + nâng campaign sẵn có
  `price_increase` (tips ba chạm + luật AI cùng hàng rào,
  reply 1/2 hai ghế thật) thay vì đẻ campaign trùng,
  activation source `price-hold` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối giữ giá → giữ
  biên: câu trả lời tử tế có sẵn trước khi khách hỏi.
- Salon anniversary thank-you (29/12/2026): nghiên cứu web
  cùng ngày — kỷ niệm tiệm là một trong số ít lý do thật để
  chạm mọi khách tiệm từng phục vụ mà không nghe như quảng
  cáo (guide anniversary 11/2026: câu chuyện trước, khách
  quen nghe trước công khai một tuần, khách lặng là lớp thứ
  hai với lý do quay lại mềm nhất, công khai cuối cùng khi
  ghế đầu đã có người — quảng cáo tốt nhất). Lỗi lớn nhất là
  giảm giá đại trà: một tuần cắt giá lấp bảy ngày, dạy khách
  chờ đợt sale sau, và với tiệm ăn chia mỗi đồng giảm ăn
  trọn phần chủ giữ vì thợ nhận theo tổng service gốc
  (5/5, 6/4, 62/38). Một dịch vụ đặc trưng vào ghế vắng
  ngày thường + perk cảm ơn chi phí thấp lấp cùng số ghế ở
  giá đầy. Khác grand opening (tiệm mới), birthday (ngày
  của khách) và win-back (cứu khách lặng không dịp): đây là
  mốc của chính tiệm để cảm ơn khách quen, mở lại khách
  lặng và lấp ghế vắng — mỗi tiệm đều có một lần mỗi năm.
  Đã thêm free tool `/free-salon-anniversary-text-generator`
  (3 khoảnh khắc: khách quen nghe trước, khách lặng quay
  lại mềm, ghế cuối rủ bạn ngồi cạnh; số năm/cửa sổ kỷ
  niệm/dịch vụ/perk chỉ là chip chủ tự chọn, trống thì
  trung tính không bịa năm/ngày/giờ/giá, không giảm giá đại
  trà, không cọc/gói trả trước/gift card) + campaign trong
  app `salon_anniversary` (template + luật AI cùng hàng
  rào, nhóm kéo khách quay lại, kênh mặc định SMS),
  activation source `anniversary` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối mốc tiệm → ghế vắng
  kín lịch giá đầy: cảm ơn đúng thứ tự biến một ngày kỷ
  niệm thành một tuần đầy ghế.
- Take-home retail (29/12/2026): nghiên cứu web/social cùng
  ngày — bán lẻ là dòng doanh thu tiệm bỏ quên trên kệ: chuẩn
  ngành 10–20% doanh thu dịch vụ, tiệm trung bình chỉ đạt
  3–5% (PBA qua Rework, cập nhật 03/2026), biên gộp 40–50%,
  không tốn phút ghế nào. Dầu dưỡng móng là món bán lẻ số
  một: rẻ, dùng hết phải mua lại, và đã nằm trong buổi làm
  nên lời giới thiệu là lời khuyên chăm sóc chứ không phải
  chào bán — thoa trong lúc làm, đưa chai khi set đang khô,
  nêu giá một lần, từ chối dễ. Social đầy nội dung bán dầu
  dưỡng, kể cả khoảnh khắc khách dùng hết chai rồi hỏi mua
  thêm. Khác add-on tại ghế (dịch vụ cộng thêm), ra mắt dịch
  vụ mới (món mới trên menu) và aftercare (hướng dẫn chăm
  sóc): đây là bán sản phẩm mang về nhà rồi nhắc trước khi
  chai cạn để lần mua lại rơi đúng buổi hẹn kế. Đã thêm free
  tool `/free-nail-retail-script-generator` (3 khoảnh khắc:
  tại ghế "cái em vừa dùng cho chị", bộ chăm sóc tại quầy,
  nhắc mua lại khi sắp hết; sản phẩm/lợi ích/thói quen/giá
  chỉ là chip chủ tự chọn, trống thì trung tính không bịa
  sản phẩm/giá/lời hứa y tế, không giảm giá gói, không cọc/
  gói trả trước/gift card, trả tại quầy khi lấy) + campaign
  trong app `retail_take_home` (template + luật AI cùng hàng
  rào, nhóm tăng hoá đơn, kênh mặc định SMS), activation
  source `retail` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối kệ hàng → hoá đơn cao hơn
  mỗi lượt khách: một chai dầu dưỡng bán cho một phần tám
  khách là tiền thật mỗi tháng mà không cần thêm ghế.
- New neighbor welcome (29/12/2026): nghiên cứu web/social
  cùng ngày — người mới chuyển tới chọn các chỗ quen trong
  2–8 tuần đầu, và tiệm nail là kiểu chọn một lần rồi gắn
  bó: thắng buổi đầu là khách quay lại mỗi 2–3 tuần nhiều
  năm. Cửa vào rẻ nhất không phải ads mà là người gặp cô
  ấy trước — leasing office chung cư, realtor trao chìa
  khoá, tiệm tóc/gym/quán cà phê gần đó — với thẻ chào nhỏ
  đưa tay trong một câu; social đầy bài "new client
  welcome offer" và hướng dẫn buổi hẹn đầu cùng lý do.
  Khác khai trương (tiệm mới), chăm khách lần đầu (đã đến
  rồi) và giới thiệu (khách cũ gửi bạn): đây là khách mới
  tới khu vực, chưa có tiệm ruột. Đã thêm free tool
  `/free-new-neighbor-welcome-text-generator` (3 khoảnh
  khắc: mời đối tác địa phương phát thẻ chào, thẻ chào/
  bài đăng cho hàng xóm mới, nhắc nhẹ khi đang ổn định
  chỉ cho người đã đồng ý nhận tin; đối tác/dịch vụ/perk/
  đường đi/giờ chỉ là chip chủ tự chọn, trống thì trung
  tính không bịa giá/khoảng cách/chỗ đậu/giờ, perk chi phí
  thấp thay giảm giá đại trà, không cọc/gói trả trước/
  gift card, trả tại tiệm trong ngày; đối tác tự đưa thẻ,
  không xin/mua thông tin liên lạc của ai) + campaign
  trong app `new_neighbor_welcome` (template + luật AI
  cùng hàng rào đồng ý, nhóm tăng tin tưởng & hoá đơn,
  kênh mặc định SMS), activation source `new-neighbor`
  dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là
  cầu nối hàng xóm mới → khách quen nhiều năm: một đối
  tác tốt gửi hai khách quen mỗi tháng đáng hơn nhiều
  tháng đăng bài.
- Just engaged / ring-ready (29/12/2026): nghiên cứu
  web/social cùng ngày — khoảng 40% màn cầu hôn rơi
  Thanksgiving→Valentine, tháng 12 là tháng đỉnh, gần 60%
  cặp đôi bắt đầu lên kế hoạch trong một tháng (The Knot
  2026 Real Weddings Study qua báo chí 12/2026); báo ngành
  salon cùng tuần nêu ghế tụt sau Giáng sinh, tháng 1–2 là
  mùa chậm và khuyên chạm cô dâu trước khi cô ấy tìm tiệm
  khác. Nhu cầu móng đầu tiên của cô ấy là ngay tuần có
  nhẫn — ảnh cận nhẫn ai cũng zoom — rồi ảnh/tiệc đính hôn,
  rồi hơn một năm ghế đều đặn trước ghế bridal party. Khác
  bridal party (nhóm tuần cưới) và Valentine (bộ hẹn hò):
  đây là bắt cô dâu từ tuần khoe nhẫn, đúng lúc ghế tháng 1
  đang vắng. Đã thêm free tool
  `/free-just-engaged-nail-text-generator` (3 khoảnh khắc:
  chúc mừng + bộ khoe nhẫn, ảnh/tiệc đính hôn, giữ nhịp tới
  ngày cưới; kiểu móng/khoảnh khắc ảnh/dịch vụ/perk/hai giờ
  chỉ là chip chủ tự chọn, trống thì trung tính không bịa
  ngày cưới/giá/giờ/khan hiếm, không cọc/gói trả trước/
  gift card, chỉ nhắn người đã chia sẻ tin vui hoặc đồng ý
  nhận tin — không cào/mua thông báo đính hôn) + campaign
  trong app `just_engaged` (template + luật AI cùng hàng
  rào đồng ý, nhóm tăng tin tưởng & hoá đơn, kênh mặc định
  SMS), activation source `just-engaged` dẫn thẳng campaign
  đó, dẫn về waitlist/trial. Đây là cầu nối nhẫn mới → cô
  dâu của tiệm cả năm: một ghế khoe nhẫn tháng 1 kéo theo
  nhịp đều đặn và ghế nhóm ngày cưới.
- Quinceañera court (29/12/2026): nghiên cứu web/social cùng
  ngày — trang tiệm cập nhật vài tuần gần đây coi đoàn
  quinceañera là một ca đặt nhóm riêng, không phải sinh nhật
  thêm người: cô bé, các damas và mẹ chụp cùng nhau cả ngày,
  bộ móng khớp màu váy (mang ảnh/mẫu vải/ruy băng), nhóm từ
  năm người đặt trước 3–5 tuần với một người liên hệ và kiểu
  nền chốt trước, bộ móng làm 1–3 ngày trước lễ để tươi cho
  nhà thờ, ảnh và điệu waltz cuối. Social đầy bộ quince dài,
  khớp váy, hoa 3D/đá — gia đình lên kế hoạch trước nhiều
  tháng nên mùa lên kế hoạch tháng 1 là lúc tiệm được chọn,
  đúng quãng ghế vắng. Khác bridal party (nhóm tuần cưới),
  prom (một đêm trường) và birthday (một nhân vật chính): ở
  đây mẹ thường đặt và trả, cả đoàn ngồi cạnh nhau, một buổi
  sáng kín một hàng ghế giá đầy. Đã thêm free tool
  `/free-quinceanera-nail-text-generator` (3 khoảnh khắc: mời
  lúc lên kế hoạch, đặt đoàn damas + mẹ, tuần lễ bộ tươi +
  xác nhận đoàn; kiểu móng/đoàn/dịch vụ/perk/hai giờ chỉ là
  chip chủ tự chọn, trống thì trung tính không bịa ngày/
  giá/giờ/khan hiếm, không cọc/gói trả trước/gift card, cả
  đoàn trả tại tiệm trong ngày; nói với gia đình lên kế
  hoạch, không nhắc rượu, chỉ nhắn gia đình đã chia sẻ tin
  hoặc đồng ý nhận tin) + campaign trong app `quinceanera`
  (template + luật AI cùng hàng rào, nhóm tăng tin tưởng &
  hoá đơn, kênh mặc định SMS), activation source
  `quinceanera` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối mùa lên kế hoạch → kín một hàng ghế tuần
  lễ: thắng gia đình từ tháng 1, nhận cả đoàn giá đầy.
- Baby shower (29/12/2026): nghiên cứu web/social cùng
  ngày — trang đặt nhóm của tiệm cập nhật vài tuần gần đây
  coi baby shower là một dịp nhóm riêng, không phải sinh
  nhật thêm chủ đề: mẹ bầu là nhân vật chính, thường một
  người host tổ chức hộ, bạn bè ngồi cạnh nhau ở ghế
  pedicure, màu pastel mềm khớp chủ đề tiệc, nhóm nhỏ đặt
  trước 1–2 tuần (nhóm lớn sớm hơn) với số khách + dịch vụ
  chốt trước ngày làm. Social đầy bộ gender-reveal/baby
  shower nên kiểu móng được lên kế hoạch, không phải ghé
  ngang. Khác bridal party (nhóm tuần cưới), quinceañera
  (đoàn gia đình) và Mother's Day (cặp mẹ-con): ở đây một
  host đặt cả hàng ghế quanh một mẹ bầu, quanh năm — đúng
  khối ghế lấp tuần vắng tháng 1 ở giá đầy. Đã thêm free
  tool `/free-baby-shower-nail-text-generator` (3 khoảnh
  khắc: mời host lúc lên kế hoạch, đặt mẹ bầu + bạn bè
  cạnh nhau, tuần tiệc xác nhận ghế; kiểu móng/nhóm/dịch
  vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống thì trung
  tính không bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả
  trước/gift card, cả nhóm trả tại tiệm trong ngày; thoải
  mái trước — mời khách nói với thợ là đang mang thai và
  hỏi bác sĩ nếu lo lắng, không khẳng định sản phẩm an
  toàn cho thai kỳ, không nhắc rượu, chỉ nhắn host/mẹ bầu
  đã chia sẻ tin hoặc đồng ý nhận tin) + campaign trong
  app `baby_shower` (template + luật AI cùng hàng rào,
  nhóm tăng tin tưởng & hoá đơn, kênh mặc định SMS),
  activation source `baby-shower` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối host lên kế hoạch
  → kín một hàng ghế quanh năm: thắng host từ sớm, nhận
  cả nhóm giá đầy.
- Team appreciation / corporate weekday row (30/12/2026):
  nghiên cứu web/social cùng ngày — hướng dẫn đặt nhóm của
  tiệm cập nhật vài tuần gần đây xếp corporate/team event vào
  đúng khối lịch mỏng nhất (sáng thứ Hai/Ba, chiều ngày
  thường): ngoài giờ cao điểm chính là sản phẩm, một người tổ
  chức, giờ bắt đầu cố định, menu rút gọn 2–3 dịch vụ để cả
  nhóm xong cùng lúc, lên kế hoạch trước khoảng 3 tuần cho
  nhóm nhỏ; bài tháng 1 nêu văn phòng lên kế hoạch wellness
  day là cửa pitch khi ghế đang vắng. Social đầy team outing
  và employee-appreciation salon day. Khác group_party (bạn bè
  ăn mừng), bridal/baby shower (một nhân vật chính) và
  slow_day (một khách giờ vắng): ở đây một organizer đặt cả
  hàng ghế ngày thường giá đầy, và một ngày tốt lặp lại theo
  quý. Đã thêm free tool
  `/free-team-appreciation-nail-text-generator` (3 khoảnh
  khắc: pitch organizer thắng sớm, đặt cả team cạnh nhau,
  tuần sự kiện + cảm ơn chốt lần sau; dịp/nhóm/dịch vụ/perk/
  hai giờ chỉ là chip chủ tự chọn, trống thì trung tính không
  bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả trước/gift
  card, thanh toán tại tiệm trong ngày; chỉ nhắn organizer đã
  hỏi hoặc khách quen giới thiệu, không cào/mua liên lạc nhân
  viên, không nhắn cả danh sách nhân viên, không nhắc rượu
  ở sự kiện công ty, hỏi nhu cầu tiếp cận trước ngày làm) +
  campaign trong app `team_appreciation` (template + luật AI
  cùng hàng rào, nhóm tăng tin tưởng & hoá đơn, kênh mặc
  định SMS), activation source `team-appreciation` dẫn thẳng
  campaign đó, dẫn về waitlist/trial. Đây là cầu nối
  organizer → kín hàng ghế ngày thường quanh năm: thắng một
  organizer tháng 1, nhận cả team giá đầy mỗi quý.
- Competition team / comp-season row (30/12/2026): nghiên
  cứu web/social cùng ngày — mùa thi đấu cheer/dance đỉnh
  tháng 1–3 (nationals/regionals dồn từ giữa tháng 1), đúng
  quãng ghế vắng sau lễ; social đầy bộ móng cheer-mom màu
  đội, mẹ đeo màu đội trên khán đài còn vận động viên cần
  móng ngắn chắc cho sân khấu/ảnh. Khác prom (một đêm
  trường), group_party (bạn bè ăn mừng) và team_appreciation
  (đồng nghiệp): ở đây một team mom/coach đặt cả hàng ghế
  đội + các mẹ giá đầy, và lịch lặp lại vài tuần một lần
  suốt mùa. Đã thêm free tool
  `/free-competition-team-nail-text-generator` (3 khoảnh
  khắc: pitch team mom thắng sớm, đặt đội + mẹ cạnh nhau,
  tuần thi + cảm ơn chốt giải sau; giải/nhóm/dịch vụ/perk/
  hai giờ chỉ là chip chủ tự chọn, trống thì trung tính
  không bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả
  trước/gift card, cả nhóm trả tại tiệm trong ngày; luôn
  kiểm luật móng của coach trước — nhiều đội bắt móng
  ngắn/trung tính trên sân khấu — không nhắc rượu, chỉ nhắn
  team mom/coach đã hỏi hoặc khách quen giới thiệu, không
  cào danh sách đội/phụ huynh) + campaign trong app
  `competition_team` (template + luật AI cùng hàng rào,
  nhóm tăng tin tưởng & hoá đơn, kênh mặc định SMS),
  activation source `competition-team` dẫn thẳng campaign
  đó, dẫn về waitlist/trial. Đây là cầu nối team mom →
  kín hàng ghế tháng vắng và lặp suốt mùa giải.
- Job interview / new job (30/12/2026): nghiên cứu web/social
  cùng ngày — tháng 1 là mùa ứng tuyển đỉnh (ngân sách mới,
  quyết tâm năm mới), đúng quãng ghế vắng sau lễ; web/social
  đầy nội dung móng phỏng vấn (ngắn vừa, nude trong/hồng nhẹ,
  đặt trước 2–4 ngày cho tươi mà settled, gel bền qua nhiều
  vòng; salon đăng guide phỏng vấn ngay tháng 12, reel móng
  phỏng vấn 24/12). Tiền nằm ở cả vòng cung, không một bộ:
  tuần phỏng vấn lấp ghế ngày thường giá đầy, vòng cuối
  refresh, tuần đầu việc mới là lúc khách một lần thành nhịp
  quen theo chu kỳ. Khác standing_appointment (nhịp của khách
  quen sẵn) và january_prebook (khách tháng 12). Đã thêm free
  tool `/free-job-interview-nail-text-generator` (3 khoảnh
  khắc: tuần phỏng vấn đặt trước 1–2 ngày, vòng cuối refresh
  bền, được việc tuần đầu + nhịp quen; khoảnh khắc nghề/look/
  dịch vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống thì
  trung tính không bịa ngày/giá/giờ/khan hiếm, không hứa kết
  quả phỏng vấn, không cọc/gói trả trước/gift card, trả tại
  tiệm trong ngày; riêng tư trước — chỉ nhắn khách đã chia sẻ
  tin hoặc đã hỏi, không cào job board/profile, không nêu tên
  công ty, không đoán lý do tìm việc) + campaign trong app
  `job_interview` (template + luật AI cùng hàng rào, nhóm tăng
  tin tưởng & hoá đơn, kênh mặc định SMS), activation source
  `job-interview` dẫn thẳng campaign đó, dẫn về waitlist/trial.
  Đây là cầu nối khoảnh khắc nghề tháng 1 → khách quen cả năm.
- Healthcare / nurse-friendly nails (30/12/2026): nghiên cứu
  web/social cùng ngày — hướng dẫn móng cho nhân viên y tế cập
  nhật tháng này dày đặc vì luật thật và khó hiểu: hướng dẫn
  quốc gia nói móng tự nhiên ngắn không quá đầu ngón tay,
  nhiều khu lâm sàng cấm sơn và móng nối hoàn toàn vì kiểm
  soát nhiễm khuẩn, chính sách từng cơ sở là quyết định cuối;
  tiệm gần bệnh viện đã đăng menu nurse-friendly + giờ hợp ca.
  Tiền nằm ở phân khúc, không một bộ: nhân viên y tế chạy ca
  nên ngày nghỉ rơi đúng ghế ngày thường vắng, bảo dưỡng móng
  tự nhiên ngắn lặp 2–3 tuần, màu thường ở chân khi tay bị
  hạn chế, màu PTO cần reset trước ca kế. Khác job_interview
  (khoảnh khắc nghề) và standing_appointment (nhịp khách quen
  sẵn): ở đây trigger là luật nơi làm + lịch ca. Đã thêm free
  tool `/free-nurse-friendly-nail-text-generator` (3 khoảnh
  khắc: menu policy-first, nhịp ca ghế ngày thường, màu PTO +
  reset đi làm lại; khoảnh khắc ca/look/dịch vụ/perk/hai giờ
  chỉ là chip chủ tự chọn, trống thì trung tính không bịa
  ngày/giá/giờ/khan hiếm, không khẳng định đạt chuẩn, không
  chào móng nối cho chăm sóc trực tiếp, móng trần gọn gàng là
  lựa chọn thật, không cọc/gói trả trước/gift card, trả tại
  tiệm trong ngày; chỉ nhắn khách đã chia sẻ công việc hoặc
  đã hỏi, không cào danh sách nhân viên, không nêu tên cơ
  sở/khoa) + campaign trong app `healthcare_nails` (template
  + luật AI cùng hàng rào, nhóm tăng tin tưởng & hoá đơn, kênh
  mặc định SMS), activation source `nurse-friendly` dẫn thẳng
  campaign đó, dẫn về waitlist/trial. Đây là cầu nối luật nơi
  làm + lịch ca → khách quen ngày thường quanh năm giá đầy.
- Men's grooming / khách nam quanh năm (30/12/2026):
  nghiên cứu web/social cùng ngày — chăm sóc móng nam là
  phân khúc tăng nhanh nhất của tiệm (bài ngành ghi lượt
  đặt của nam tăng mạnh theo năm, nhóm 25–40 là nhóm mới
  lớn nhất; social tuần này đầy reel manicure/pedicure nam
  từ tiệm thường, không chỉ concept nam-only). Lần đầu
  phần lớn là bảo dưỡng không phải màu: dáng gọn, chăm
  cuticle, pedicure mềm da chai, finish matte/không sơn.
  Rào cản không phải giá mà là không biết gọi tên dịch vụ
  gì — thắng bằng nói thẳng tên dịch vụ, "không cần sơn",
  ghế ngày thường giờ trưa/sau giờ làm. Khác fathers_day
  (quà cho bố một lần/năm) và healthcare_nails (luật nơi
  làm): ở đây trigger là phân khúc quanh năm chưa khai
  thác. Đã thêm free tool
  `/free-mens-manicure-text-generator` (3 khoảnh khắc:
  lần đầu dễ dàng không cần sơn, nhịp bảo dưỡng ngày
  thường, sẵn sàng sự kiện + chốt lịch tiếp; dịp/finish/
  dịch vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống thì
  trung tính không bịa ngày/giá/giờ/khan hiếm, không cọc/
  gói trả trước/gift card, trả tại tiệm trong ngày; chào
  đón trước — không trêu chọc, không "real men", không
  giả định muốn/không muốn màu, không hứa điều trị móng
  quặp/nấm/đau hay chẩn đoán, chỉ nhắn khách đã đồng ý
  hoặc mời qua khách quen đã hỏi) + campaign trong app
  `mens_grooming` (template + luật AI cùng hàng rào, nhóm
  tăng tin tưởng & hoá đơn, kênh mặc định SMS), activation
  source `mens-manicure` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối lần đầu dễ dàng → ghế
  bảo dưỡng cố định giá đầy quanh năm.
- Senior weekday / khách hưu trí giờ trưa (30/12/2026):
  nghiên cứu web cùng ngày — hướng dẫn tháng 1 đồng thuận
  ghế trống là ghế ngày thường Tue–Thu cuối buổi sáng tới
  đầu giờ chiều, khi khách quen đang đi làm và trẻ con ở
  trường; cách thắng là lấp bằng người có lịch sẵn khớp
  khung đó chứ không giảm giá đại trà, và khách hưu trí/
  senior chính là phân khúc đó (giờ trưa linh hoạt, trung
  thành khi tiệm yên tĩnh không vội, nhịp manicure/
  pedicure đều vài tuần, bạn/con gái đi cùng biến một ghế
  vắng thành hai ghế giá đầy). Khác slow_day (perk giờ vắng
  cho mọi người) và standing_appointment (nhịp khách quen
  sẵn có): ở đây trigger là giai đoạn đời có giờ trống
  trùng giờ vắng nhất của tiệm. Đã thêm free tool
  `/free-senior-weekday-nail-text-generator` (3 khoảnh khắc:
  ghế trưa yên tĩnh không vội, rủ bạn hai ghế cạnh nhau,
  bộ tươi trước khi gia đình tới thăm; dịp/look/dịch vụ/
  perk/hai giờ chỉ là chip chủ tự chọn, trống thì trung
  tính không bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả
  trước/gift card, trả tại tiệm trong ngày; tôn trọng
  trước — không chê tuổi, không giả định hạn chế sức
  khoẻ/vận động/ngân sách, không hứa điều trị tiểu đường/
  tuần hoàn/viêm khớp/móng quặp/nấm/đau, chi tiết tiếp cận
  chỉ khi chủ tự chọn và thật, chỉ nhắn khách đã đồng ý
  hoặc mời qua khách quen/gia đình đã hỏi, không cào danh
  sách viện dưỡng lão/nhà thờ/câu lạc bộ) + campaign trong
  app `senior_weekday` (template + luật AI cùng hàng rào,
  nhóm tăng tin tưởng & hoá đơn, kênh mặc định SMS),
  activation source `senior-weekday` dẫn thẳng campaign đó,
  dẫn về waitlist/trial. Đây là cầu nối giờ trưa trống →
  khách quen trung thành lấp đúng ghế vắng nhất quanh năm
  giá đầy.
- Snowbird season / khách trú đông (31/12/2026): nghiên cứu
  web/social cùng ngày — khách trú đông tới các bang ấm
  tháng 11–1 và ở nhiều tháng, không phải vài ngày: hướng
  dẫn tiệm cập nhật mùa này nói đặt ghế đầu tiên ngay tuần
  mới tới, bộ móng mang theo thường đã vài tuần tuổi từ nơi
  xa (tháo + bộ mới, không fill đè sản phẩm không rõ), rồi
  đặt cả mùa — cùng ghế, cùng giờ, vài tuần một lần, khung
  cuối buổi sáng–đầu giờ chiều ngày thường khi khách địa
  phương muốn tối/cuối tuần; tháng 1 là đỉnh của các tiệm
  này vì một khách trú đông là cả mùa ghế lặp lại giá đầy,
  cộng bạn bè/gia đình tới thăm ngồi cạnh nhau, và năm sau
  cô ấy quay lại với tiệm đã giữ nhịp cho mình. Khác
  senior_weekday (giai đoạn đời địa phương lấp giờ trưa) và
  new_neighbor_welcome (chuyển nhà hẳn): ở đây trigger là
  mùa trú đông mà ghế đầu tiên quyết định cả mùa. Đã thêm
  free tool `/free-snowbird-nail-text-generator` (3 khoảnh
  khắc: tuần mới tới ghế đầu mùa, nhịp cùng ghế cả mùa,
  khách tới thăm ngồi cạnh nhau; dịp/look/dịch vụ/perk/hai
  giờ chỉ là chip chủ tự chọn, trống thì trung tính không
  bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả trước/gift
  card, trả tại tiệm trong ngày từng ghế; tôn trọng trước —
  không giả định tuổi/sức khoẻ/ngân sách, không chê tiệm
  quê nhà hay bộ móng mang theo, hỏi rõ sản phẩm đang có,
  không hứa điều trị, chỉ nhắn khách trú đông cũ đã đồng ý
  hoặc mời qua khách quen đã hỏi, không cào danh sách
  condo/HOA/RV park/câu lạc bộ) + campaign trong app
  `snowbird_season` (template + luật AI cùng hàng rào, nhóm
  tăng tin tưởng & hoá đơn, kênh mặc định SMS), activation
  source `snowbird` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối tuần mới tới → cả mùa ghế
  giá đầy và năm sau quay lại.
- Vacation trip / móng trước chuyến đi (31/12/2026): nghiên cứu
  web/social cùng ngày — hướng dẫn tiệm cập nhật tháng này đồng
  thuận một luật thời điểm: đặt mani + pedi 1–3 ngày trước khi đi
  (gel ~2 ngày, acrylic/dip và chân 2–3 ngày, sơn thường hôm
  trước), chọn finish theo độ dài chuyến, tay + chân một lượt
  ghế; social tháng 12 đầy nội dung pre-vacation maintenance và
  cruise nails đúng lúc khách lên kế hoạch chuyến tháng 1. Tiền
  nằm ở vé combo mani+pedi giá đầy, bạn đồng hành ngồi cạnh nhau,
  và reset chào về nhà biến khách một chuyến thành khách nhịp
  quen. Khác spring_break (một tuần lịch trường) và snowbird (ở
  nhiều tháng): ở đây trigger là ngày khởi hành khách đã chốt.
  Đã thêm free tool `/free-vacation-nail-text-generator` (3 khoảnh
  khắc: trước khi đi 1–3 ngày, bạn đồng hành cạnh nhau, chào về
  nhà reset + nhịp tiếp; dịp/look/dịch vụ/perk/hai giờ chỉ là chip
  chủ tự chọn, trống thì trung tính không bịa ngày/giá/giờ/điểm
  đến/khan hiếm, không hứa bộ móng bền số ngày cụ thể, không hứa
  điều trị, không cọc/gói trả trước/gift card, trả tại tiệm trong
  ngày; chỉ nhắn khách đã chia sẻ kế hoạch đi hoặc đã hỏi, không
  cào danh sách du lịch/cruise/hãng bay) + campaign trong app
  `vacation_trip` (template + luật AI cùng hàng rào, nhóm tăng
  tin tưởng & hoá đơn, kênh mặc định SMS), activation source
  `vacation` dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây là
  cầu nối ngày khởi hành đã chốt → vé combo giá đầy và khách quen.
- New mom reset / mẹ mới quay lại (31/12/2026): nghiên cứu
  web/social cùng ngày — social tháng 12 đầy nội dung "first
  set postpartum" và "New Mommy Reset": khách quen biến mất
  lúc bầu và những tuần đầu sau sinh, ghế đầu tiên quay lại
  quyết định cô ấy thành khách nhịp quen trở lại hay trôi
  sang tiệm gần nhất; hướng dẫn chăm móng cho mẹ mới đồng
  thuận bộ ngắn, mịn, ít bảo dưỡng chịu được rửa tay liên
  tục, sơn là lựa chọn không bắt buộc. Tiền nằm ở khách quen
  đã biết quay lại giá đầy, ghế ngày thường yên tĩnh hợp lịch
  của cô ấy, người thân/bạn ngồi cạnh biến một ghế thành
  hai, nhịp đi làm lại giữ khách nhiều năm. Khác baby_shower
  (tiệc trước sinh) và mothers_day (một ngày quà/năm): ở đây
  trigger là chính cô ấy quay lại. Đã thêm free tool
  `/free-new-mom-nail-text-generator` (3 khoảnh khắc: giờ yên
  tĩnh đầu tiên, rủ người thân hai ghế cạnh nhau, nhịp quen
  trở lại; dịp/look/dịch vụ/perk/hai giờ chỉ là chip chủ tự
  chọn, trống thì trung tính không bịa ngày/giá/giờ/khan
  hiếm, không cọc/gói trả trước/gift card, trả tại tiệm
  trong ngày; chăm sóc trước — không guilt vì vắng lâu,
  không nhận xét cơ thể/ngoại hình, không giả định cho bú/
  ngủ/chăm con/cảm xúc, không hứa điều trị, chỉ nhắn khách
  đã chia sẻ tin vui hoặc đã hỏi, không cào group mẹ/bỉm,
  registry hay danh sách bệnh viện) + campaign trong app
  `new_mom_reset` (template + luật AI cùng hàng rào, nhóm
  tăng tin tưởng & hoá đơn, kênh mặc định SMS), activation
  source `new-mom` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối giờ yên tĩnh đầu tiên →
  khách quen giá đầy quay lại nhiều năm.
- College campus / sinh viên quay lại campus (31/12/2026):
  nghiên cứu web/social cùng ngày — hướng dẫn tiệm cập nhật
  tháng này đồng thuận tháng 1 là mùa vắng, thắng bằng lấp
  ghế ngày thường cụ thể chứ không giảm giá đại trà; social
  tuần này đầy sorority primary recruitment tháng 1 (ví dụ
  28–31/1) đúng lúc sinh viên quay lại campus học kỳ xuân.
  Tiền nằm ở cả học kỳ, không một bộ: bộ tươi trước khi vào
  lớp/tuần recruitment, bạn cùng phòng ngồi cạnh nhau kín một
  hàng ghế, nhịp ngày thường giữa các tiết lặp lại cả kỳ giá
  đầy, cộng formal/ngày chụp ảnh. Khác back_to_school (K-12
  tháng 8), competition_team (mùa thi đấu) và prom (một đêm
  trường): ở đây trigger là chính học kỳ. Đã thêm free tool
  `/free-college-campus-nail-text-generator` (3 khoảnh khắc:
  quay lại campus trước khi vào lớp, bạn cùng phòng một hàng
  ghế, nhịp học kỳ giữa các tiết; dịp/look/dịch vụ/perk/hai
  giờ chỉ là chip chủ tự chọn, trống thì trung tính không bịa
  ngày/giá/giờ/khan hiếm, không hứa kết quả recruitment/học
  tập/xã hội, không nhắc rượu, không giả định tuổi/ngân sách/
  ai trả, không hứa điều trị, không cọc/gói học kỳ trả trước/
  membership/gift card, trả tại tiệm trong ngày; chỉ nhắn
  khách đã chia sẻ kế hoạch hoặc đã hỏi, không cào danh sách
  ký túc xá/sorority/lớp học/campus) + campaign trong app
  `college_campus` (template + luật AI cùng hàng rào, nhóm
  tăng tin tưởng & hoá đơn, kênh mặc định SMS), activation
  source `college-campus` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối tuần quay lại campus → cả
  học kỳ ghế ngày thường giá đầy.
- Game day / Super Bowl trùng Valentine (31/12/2026): nghiên cứu
  web/social cùng ngày — Super Bowl LXI rơi đúng Chủ nhật
  14/2/2027, trùng Valentine (lịch NFL qua các hướng dẫn nail
  game-day cập nhật tháng này), một cuối tuần hai deadline:
  watch party và date night; social đầy bài tiệm đăng "game day
  ready" và "2 spots open tomorrow" phút chót tuần thi đấu,
  trong khi hướng dẫn tháng 1 đồng thuận tháng vắng thắng bằng
  lấp ghế cụ thể giá đầy chứ không giảm đại trà. Tiền nằm ở ghế
  thứ Năm–thứ Bảy trước trận: bộ màu đội hoặc tim+màu đội dùng
  được cả tiệc lẫn hẹn hò, chủ tiệc và bạn bè ngồi cạnh nhau một
  hàng, rồi reset trung tính sau trận biến khách tiệc thành nhịp
  quen. Khác valentine_prebook (chính ngày hẹn), tet_valentine
  (đỉnh kép của tiệm Việt) và group_party (tiệc bất kỳ): ở đây
  trigger là cuối tuần thi đấu trùng Valentine. Đã thêm free tool
  `/free-game-day-nail-text-generator` (3 khoảnh khắc: sẵn sàng
  tiệc trước trận, hàng ghế watch party, reset sau trận; dịp/
  look/dịch vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống thì
  trung tính không bịa ngày/giá/giờ/khan hiếm, không cọc/gói trả
  trước/membership/gift card, trả tại tiệm trong ngày; tôn trọng
  trước — chỉ màu đội không logo/thương hiệu đội, không hứa thắng
  trận, không nhắc rượu/cá cược, không giả định khách là fan hay
  theo đội nào, không hứa điều trị, chỉ nhắn khách đã chia sẻ kế
  hoạch hoặc đã hỏi, không cào danh sách fan/tiệc/khu phố) +
  campaign trong app `game_day` (template + luật AI cùng hàng
  rào, nhóm tăng tin tưởng & hoá đơn, kênh mặc định SMS),
  activation source `game-day` dẫn thẳng campaign đó, dẫn về
  waitlist/trial. Đây là cầu nối cuối tuần hai deadline → ghế
  giá đầy giữa mùa vắng nhất và khách quen sau trận.
- Galentine's party / hàng ghế bạn bè (31/12/2026): nghiên cứu
  web/social cùng ngày — Galentine's 13/2/2027 rơi đúng thứ Bảy,
  một ngày trọn cho nhóm bạn ngay trước Valentine; kế hoạch nhóm
  làm từ tháng 1 cùng tuần đặt Valentine và nhóm cần thời gian
  chốt ngày nên người tổ chức cần kế hoạch rõ từ sớm; social cuối
  tháng 12 đã có tiệm đăng sự kiện Galentine's và tiệc pedi nhóm
  bạn. Tiền nằm ở một người tổ chức lấp cả hàng: hai–bốn bạn ngồi
  cạnh nhau giá đầy, một điểm nhấn chung (cùng màu khác dáng, một
  tim nhỏ, bảng màu chung), refresh tháng 3 chốt trước khi rời
  ghế, mỗi khách thành khách quen. Khác valentine_prebook (chính
  ngày hẹn, Galentine's chỉ là một khoảnh khắc), game_day (tiệc
  xem chung) và group_party (tiệc bất kỳ): ở đây trigger là ngày
  của nhóm bạn và người tổ chức đặt hàng ghế. Đã thêm free tool
  `/free-galentine-nail-text-generator` (3 khoảnh khắc: lên kế
  hoạch tháng 1 đặt hàng ghế, điểm nhấn chung, refresh tháng 3;
  dịp/look/dịch vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống
  thì trung tính không bịa ngày/giá/sĩ số/giờ/khan hiếm, không
  cọc/gói trả trước/membership/gift card, trả tại tiệm trong
  ngày; tôn trọng trước — không giả định độc thân/đang hẹn hò/
  ăn mừng kiểu nào, không nhắc rượu, không hứa điều trị, chỉ
  nhắn khách đã chia sẻ kế hoạch hoặc đã hỏi, không cào danh
  sách bạn bè/nhóm/khu phố) + campaign trong app
  `galentine_party` (template + luật AI cùng hàng rào, nhóm tăng
  tin tưởng & hoá đơn, kênh mặc định SMS), activation source
  `galentine` dẫn thẳng campaign đó, dẫn về waitlist/trial. Đây
  là cầu nối kế hoạch tháng 1 → hàng ghế giá đầy thứ Bảy và
  khách quen tháng 3.
- Mardi Gras / Carnival (31/12/2026): nghiên cứu web/social
  cùng ngày — mùa Carnival mở 6/1, Fat Tuesday rơi thứ Ba
  9/2/2027, ba ngày sau Tết 6/2 và năm ngày trước Valentine;
  các hướng dẫn nail cập nhật tháng này đã lên kế hoạch bộ tím/
  xanh lá/vàng (skittles, French tím viền vàng, cat-eye ngọc
  lục, glitter vàng), parade weekend và tiệc king cake lấp các
  tuần giữa. Tiền nằm ở hai lần ghế giá đầy trong một tuần: bộ
  parade đặt sớm, bạn bè ngồi cạnh nhau trước parade, rồi
  refresh Valentine đổi màu chốt trước khi rời ghế thành nhịp
  quen. Khác tet_valentine (đỉnh Tết), valentine_prebook
  (chính ngày hẹn), galentine_party (ngày nhóm bạn) và
  group_party (tiệc bất kỳ): ở đây trigger là mùa Carnival và
  lịch parade. Đã thêm free tool
  `/free-mardi-gras-nail-text-generator` (3 khoảnh khắc: mùa
  Carnival mở bộ đầu tiên, hàng ghế parade, refresh Valentine;
  dịp/look/dịch vụ/perk/hai giờ chỉ là chip chủ tự chọn, trống
  thì trung tính không bịa ngày/giá/sĩ số/giờ/khan hiếm, không
  cọc/gói trả trước/membership/gift card, trả tại tiệm trong
  ngày; tôn trọng trước — chỉ màu, không tên/logo krewe hay
  thương hiệu, không nhắc rượu, không giả định khách đi parade
  hay giữ Mùa Chay kiểu nào, không hứa điều trị, chỉ nhắn
  khách đã chia sẻ kế hoạch hoặc đã hỏi, không cào danh sách
  krewe/parade/khu phố) + campaign trong app `mardi_gras`
  (template + luật AI cùng hàng rào, nhóm tăng tin tưởng & hoá
  đơn, kênh mặc định SMS), activation source `mardi-gras` dẫn
  thẳng campaign đó, dẫn về waitlist/trial. Đây là cầu nối mùa
  Carnival → hai ghế giá đầy trong một tuần và khách quen sau
  Fat Tuesday.
