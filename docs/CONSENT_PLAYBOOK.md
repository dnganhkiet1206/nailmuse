# CONSENT_PLAYBOOK — Học cơ chế đồng ý & marketing hợp lệ, áp cho Polisha AI

> Nghiên cứu 22/12/2026. Phạm vi: Shopify, Klaviyo, Attentive, Podium, Birdeye —
> popup giảm giá đổi email/SĐT, double opt-in, SMS/email marketing,
> abandoned cart/booking, win-back, review request, compliance TCPA/CAN-SPAM.
> Chỉ học **cơ chế** hợp lệ; không sao chép thương hiệu, tên tính năng độc quyền,
> giao diện hay nội dung của các nền tảng trên.
>
> Đây là tài liệu sản phẩm, **không phải tư vấn pháp lý**. Trước khi bật gửi
> SMS/email thật cho khách của tiệm, cần luật sư rà soát wording đồng ý,
> Terms/Privacy và luật bang nơi tiệm hoạt động (xem `docs/LEGAL_CHECKLIST.md`).

## 0. Bối cảnh Polisha để đối chiếu
> **Kinh tế chia thợ (22/12/2026):** giảm giá lần đầu của trang join trừ
> thẳng vào phần chủ — thợ nhận theo giá gốc (5/5, 6/4, 62/38), chủ giữ =
> giá × (tỷ lệ chủ − %giảm) trước rent/supplies/phí thẻ. Ưu tiên perk chi
> phí thấp hoặc giảm nhỏ (mặc định 10%); JoinOfferPanel cảnh báo + xác nhận
> lần 2 khi phần chủ giữ dưới sàn chủ đặt (mặc định 30% giá gốc). Chi tiết
> ở `docs/GROWTH_PLAN.md` mục "Kinh tế chia thợ".


- Polisha AI là lớp marketing cộng thêm cho tiệm nail ở Mỹ (chủ tiệm Việt,
  giao diện EN/VI, nội dung gửi khách bằng tiếng Anh), không thay booking/POS,
  không lấy tiền của khách tiệm trước (không cọc/gói trả trước/gift card).
- Đã có trong code (đọc kiểm chứng 22/12/2026, tài liệu này không sửa code):
  - Trang join public theo link/QR của từng tiệm, giảm giá lần đầu, checkbox
    đồng ý bắt buộc (server từ chối nếu `consent !== true`), trạng thái
    `unknown / pending / confirmed / opted_out`, ghi nguồn đăng ký (`source`),
    link unsubscribe theo token.
  - Double opt-in qua email xác nhận khi khách để lại email **và** email hệ
    thống đã cấu hình; chưa xác nhận thì chưa gửi marketing, mã giảm giá chỉ
    hiện sau khi xác nhận.
  - Rebook / win-back / review booster / campaign SMS-Email: hiện chủ yếu là
    **soạn nội dung để chủ tiệm gửi** (copy-and-send), SMS luôn được gắn dòng
    `Reply STOP to opt out.`, campaign review có luật cấm tặng ưu đãi đổi
    review và cấm chỉ hỏi khách vui (no review gating).
  - Email duyệt đăng bài + đồng ý tự động hoá đăng bài (`consentAt`,
    `autoApprove`) cho **chủ tiệm** — đây là một miền đồng ý khác hẳn đồng ý
    marketing của **khách tiệm**; không được trộn hai loại này (mục 7.4).
- Hai khoảng trống so với chuẩn của các nền tảng dưới đây, cần sửa trước khi
  gửi thật (chi tiết mục 7.1):
  1. Một checkbox chung cho "texts and/or emails" — Klaviyo/Attentive đều tách
     đồng ý SMS khỏi email.
  2. Khách chỉ để lại SĐT (không email) được `confirmed` ngay — chưa có bước
     xác nhận thứ hai cho SMS (double opt-in SMS).

## 1. Bảng tổng hợp: học gì — áp ở đâu — không áp gì

| Cơ chế | Học từ | Áp vào Polisha ở đâu | Không áp / lưu ý |
|---|---|---|---|
| Popup/form giảm giá lần đầu đổi email/SĐT, mã hiện ở bước thành công | Shopify Forms, Klaviyo, Attentive sign-up units, Podium QR/sign-up page | Trang join public link/QR tại quầy + link trong bài đăng/story; mã giảm lần đầu chỉ hiện sau xác nhận | Không popup chặn màn hình trên trang của tiệm khách (Polisha không sở hữu website tiệm); không vòng quay may mắn/dark pattern |
| Checkbox đồng ý riêng, không tick sẵn; disclosure ngay trên nút/checkbox | Klaviyo, Attentive, Birdeye (10DLC best practice) | Tách 2 checkbox SMS và email trên trang join; disclosure ghi rõ tiệm nào gửi, loại tin, tần suất, phí, STOP/unsubscribe, "consent is not a condition of purchase" | Không dùng chế độ "submit form = tự động đăng ký marketing" (Shopify có tuỳ chọn này) và không preselect checkbox |
| Double opt-in email (bấm link xác nhận mới vào list + mới nhận mã) | Shopify, Klaviyo | Đã có cho luồng email; giữ nguyên, thêm nhắc xác nhận tối đa 1 lần | Email xác nhận không chứa quảng cáo |
| Double opt-in SMS (nhập SĐT → xác nhận bằng tin nhắn/mã OTP/reply Y) | Klaviyo (bắt buộc với abandoned cart ở Mỹ theo carrier), Attentive, Birdeye | Bổ sung cho luồng chỉ-SĐT khi có nhà cung cấp SMS/10DLC; trước đó ghi trạng thái pending, chưa gửi marketing | Không tự chế gửi SMS từ số cá nhân/chưa đăng ký 10DLC |
| Form nhiều bước: email trước, SMS bước sau (tuỳ chọn rõ ràng) | Klaviyo (khuyến nghị mạnh), Attentive 2-in-1 | Trang join: bước 1 email hoặc SĐT, bước 2 mời thêm kênh còn lại — giảm cảm giác "bắt buộc cho cả hai" | Không ép SMS để nhận giảm giá nếu đã cho email (và ngược lại) |
| Giảm ma sát đăng ký trên mobile bằng chạm-để-nhắn (tap-to-text) | Attentive (cơ chế two-tap có bằng sáng chế), Klaviyo keyword/tap-to-text, Podium keyword | Bản generic: QR/link mở sẵn tin nhắn soạn trước tới số của tiệm/nhà cung cấp, khách tự bấm gửi = hành động đồng ý rõ ràng | Không dùng tên/thương hiệu "two-tap", không sao chép triển khai độc quyền; chỉ dùng khi có số gửi hợp lệ + disclosure đi kèm QR/link |
| Welcome series tách riêng email/SMS, mã duy nhất có hạn dùng | Klaviyo, Shopify | Sau xác nhận: 1 tin chào + mã; vài ngày sau nhắc đặt lịch lần đầu nếu chưa dùng mã (chỉ kênh đã đồng ý) | Không chuỗi dài dồn dập; mã dùng 1 lần, có hạn, chống dùng lại |
| Abandoned cart/checkout/browse → nhắc hoàn tất | Shopify, Klaviyo, Attentive | Tương đương ngành nail: đăng ký join chưa xác nhận (nhắc xác nhận), khách hỏi lịch chưa chốt (missed-call text-back, cancellation waitlist), khách quá chu kỳ chưa đặt lại (rebook) | Polisha không có giỏ hàng/checkout/booking nên không có "abandoned booking" thật; không gửi abandoned email cho "tất cả khách" như tuỳ chọn của Shopify — chỉ người đã đồng ý |
| Giới hạn abandoned SMS: double opt-in, tối đa 1 SMS, trong 48 giờ, disclosure có nhắc nhắc-giỏ | Klaviyo (yêu cầu TCPA/CTIA/carrier ở Mỹ) | Áp nguyên tắc tương tự cho nhắc-chưa-chốt-lịch bằng SMS: 1 tin, gần thời điểm phát sinh, disclosure join có nêu loại tin này | Không chuỗi 3 tin SMS dồn dập kiểu e-commerce cho tiệm nail |
| Win-back theo độ lâu chưa quay lại, mã có hạn, phân tầng | Klaviyo winback flow; Polisha đã có 3 tầng win-back | Giữ 3 tầng hiện có (vừa quá chu kỳ 2–3 tuần / trôi 6–8 tuần / mất 3+ tháng), chỉ gửi cho `confirmed`, tôn trọng trần tần suất chung | Không giảm giá đại trà cho khách quen; không guilt-trip |
| Review request ngay sau buổi hẹn + nhắc tự động, link thẳng tới Google | Podium, Birdeye | Review Booster: gửi cùng một lời mời cho mọi khách sau buổi hẹn, link/QR Google của tiệm, tối đa 1 lần nhắc | Không tặng giảm giá/quà đổi review, không lọc khách vui (review gating), không xin 5 sao, không ép viết tại quầy — Google cấm, FTC phạt (mục 6.3) |
| Phân loại tin: feedback / marketing / service, tuỳ chọn riêng từng loại | Birdeye (NOMKT/NOFB/NOSERV), Podium (marketing vs non-marketing) | Preference theo mục đích: ưu đãi & lịch trống / nhắc đặt lại / xin review; STOP là dừng tất cả marketing | Không lén gắn quảng cáo vào tin "service" (nhắc hẹn, xác nhận) — gắn là thành marketing, cần đồng ý marketing |
| Hồ sơ đồng ý kiểm toán được: ai, kênh nào, lúc nào, nguồn nào, wording nào, huỷ lúc nào | Attentive audit records, Podium "document date/time/method", Klaviyo consent timestamps | Bảng audit log cho mỗi lần opt-in/opt-out của khách tiệm (mục 7.2) | Không chỉ lưu 1 cờ trạng thái chung cho mọi kênh/mục đích |
| Suppression: STOP/biến thể, quiet hours, tần suất, số đã đổi chủ | Attentive, Klaviyo, Birdeye | Danh sách chặn theo tiệm áp cho mọi campaign/flow; chỉ gửi 8am–9pm giờ địa phương của khách (chặt hơn: 9am–8pm), trần tần suất/tiệm | Không xây cơ sở dữ liệu "litigator" như Attentive — ngoài tầm và rủi ro dữ liệu |
| Thu thập opt-in tại mọi điểm chạm thật: quầy, POS, hoá đơn, social, email mời đăng ký SMS | Podium, Birdeye | QR tại quầy/gương/ghế, link trong caption/story, chữ ký email của tiệm, thẻ cảm ơn kèm QR join (tách khỏi QR review) | Không nhập danh sách khách cũ từ POS/CSV rồi nhắn marketing như đã đồng ý; danh sách cũ chỉ được **mời** opt-in qua kênh họ đã đồng ý |

## 2. Shopify — form, checkout consent, automation bỏ giỏ

Cơ chế đáng học:

- **Shopify Forms** có popup và inline form; tiêu đề nêu ưu đãi, bước thành
  công có thể hiện mã giảm giá. Ba chế độ đồng ý: đăng ký ngầm khi submit,
  chỉ khi tick checkbox, hoặc không đăng ký marketing (cho form liên hệ).
  Email verification không thay double opt-in; double opt-in SMS để trạng
  thái `pending` và đối tác SMS phải xác nhận rồi mới chuyển `confirmed`.
- **Checkout marketing opt-in**: checkbox email/SMS tại checkout/đăng nhập;
  đồng ý chỉ tính khi khách tick và đi tiếp; có tuỳ chọn preselect theo vùng.
  Nếu gửi abandoned cart reminder thì phải sửa chữ cạnh checkbox để nói rõ
  loại tin đó.
- **Marketing automations** (Shopify Messaging): recover abandoned checkout /
  cart / product browse, welcome new subscribers, post-purchase, customer
  appreciation. Mặc định chỉ gửi cho người đã subscribe marketing; riêng
  abandoned checkout **email** có thể đổi sang "All customers", SMS/WhatsApp
  thì không đổi được.

Áp cho Polisha:

- Trang join = "inline form + success step hiện mã" của Shopify, nhưng đặt ở
  nơi tiệm thật sự có khách: QR tại quầy, link bio/caption. Mã chỉ hiện sau
  xác nhận (đã đúng hướng double opt-in email).
- Chữ cạnh checkbox phải liệt kê đúng loại tin sẽ gửi (ưu đãi, lịch trống,
  nhắc đặt lại, xin review) — học từ yêu cầu sửa chữ khi có abandoned reminder.
- Automation tương đương: welcome (sau xác nhận), post-visit (cảm ơn + review
  request + chốt lịch lần sau tại ghế), "abandoned" = join chưa xác nhận /
  hỏi lịch chưa chốt.

Không áp:

- Chế độ đăng ký ngầm khi submit và checkbox preselect: hợp lệ ở vài vùng cho
  email e-commerce nhưng phá niềm tin của khách tiệm nail và không đủ cho SMS.
- Gửi abandoned email cho mọi khách chưa đồng ý: Polisha giữ chuẩn chặt hơn —
  chỉ người `confirmed`. CAN-SPAM không bắt opt-in trước cho email nhưng
  chuẩn sản phẩm + deliverability + niềm tin chủ tiệm Việt không đáng đánh đổi.
- Popup exit-intent/spin-wheel: Polisha không chạy trên website của tiệm;
  popup trên landing Polisha để bắt email chủ tiệm (waitlist/trial) là miền
  khác, nếu làm thì vẫn phải checkbox rõ ràng, không dark pattern.

## 3. Klaviyo — chuẩn mực tách kênh, double opt-in, flow

Cơ chế đáng học (quan trọng nhất cho Polisha):

- **SMS consent phải riêng**: không dùng chung checkbox email+SMS; SMS phải rõ
  là tuỳ chọn; disclosure đặt ngay trên checkbox/nút; không ép SMS để mua hàng;
  danh sách mua/lead-gen/affiliate không phải đồng ý. Đồng ý email ≠ đồng ý SMS.
- **Form nhiều bước** (email bước 1, SĐT bước 2) là cách tốt nhất khi thu cả
  hai kênh; form một bước chỉ nên dùng khi double opt-in bật và SMS ghi rõ
  tuỳ chọn.
- **Double opt-in**: email — chưa xác nhận thì chưa vào list, chưa chạy welcome,
  và không nên hiện mã ngay (tránh lấy mã rồi không xác nhận). SMS — luôn
  khuyến nghị; ở Mỹ là yêu cầu của carrier cho mọi flow abandoned cart.
  Cách xác nhận: Smart Opt-in (mã OTP nhập vào form), keyword (nhắn từ khoá),
  tap-to-text.
- **Abandoned cart SMS (Mỹ)**: double opt-in + tối đa **1 SMS/người** + gửi
  trong **48 giờ** + đồng ý rõ ràng gồm cả nhắc bỏ giỏ (nêu trong disclosure)
  + ghi vào mobile terms/privacy.
- **Flow**: welcome tách riêng email và SMS (vì opt-in riêng, mỗi flow chỉ vào
  một lần); winback kích hoạt theo lâu chưa mua, tuỳ biến theo lịch sử; mã
  duy nhất một lần có hạn dùng cho welcome/winback/abandoned; có time delay
  giữa các tin, flow filter theo trạng thái đồng ý.

Áp cho Polisha:

- Sửa trang join thành **2 checkbox riêng** (SMS / email), mỗi cái không tick
  sẵn, disclosure riêng ngay trên từng checkbox; hoặc form 2 bước. Đây là thay
  đổi ưu tiên số 1 của playbook này.
- Luồng chỉ-SĐT: trạng thái `pending` cho tới khi xác nhận bằng OTP/reply
  (khi có nhà cung cấp SMS); mã giảm giá hiện sau xác nhận như luồng email.
- Welcome tách kênh; win-back giữ 3 tầng hiện có nhưng thêm flow filter:
  chỉ `confirmed` đúng kênh, chưa opt-out, chưa vượt trần tần suất, mã (nếu
  có) duy nhất + hạn dùng.
- Nhắc khách hỏi-lịch-chưa-chốt bằng SMS theo trần abandoned: 1 tin, trong
  48 giờ, disclosure join đã nêu loại tin "openings/reminders".

Không áp:

- Phân khúc/segment e-commerce sâu (dự đoán giá trị đơn, browse abandonment
  theo sản phẩm): tiệm nail không có dữ liệu đó; chu kỳ 2–3 tuần + dịch vụ
  gần nhất là đủ.
- Chuỗi abandoned nhiều tin tăng dần giảm giá: huấn luyện khách chờ giảm giá,
  trái nguyên tắc không giảm giá đại trà của Polisha.

## 4. Attentive — giảm ma sát mobile + hạ tầng compliance

Cơ chế đáng học:

- **Sign-up units** với ưu đãi rõ ràng, legal language cập nhật, link
  terms/privacy, nút CTA nhắc lại thứ khách nhận được; thu email+SĐT+preference
  trong cùng trải nghiệm nhưng vẫn opt-in SMS rõ ràng; mua danh sách là cấm.
- **Giảm ma sát mobile**: chạm vào unit → mở sẵn tin nhắn soạn trước → khách
  bấm gửi để opt-in (không phải gõ SĐT, tránh sai số). Desktop nhập SĐT tay
  thì double opt-in bằng reply "Y". Standard flow dùng double opt-in để tái
  xác nhận đồng ý + kiểm chứng số.
- **Compliance ở tầng nền tảng**: hồ sơ opt-in/opt-out/message để trả lời khiếu
  nại TCPA (audit), chặn số gắn với kiện tụng SMS, nhận diện ý định opt-out
  viết sai/lệch chuẩn, quiet hours, xử lý số đã đổi chủ (reassigned numbers).

Áp cho Polisha:

- Bản generic của giảm-ma-sát: QR/link `sms:` mở sẵn tin nhắn tới số gửi của
  tiệm (khi đã có nhà cung cấp + 10DLC), nội dung soạn sẵn nêu rõ đang đăng ký
  nhận ưu đãi của tiệm nào; disclosure in ngay dưới QR/link. Khách tự bấm gửi
  là hành động đồng ý chủ động, đồng thời xác thực đúng số.
- Audit trail đầy đủ cho từng khách (mục 7.2) và nhận diện opt-out biến thể
  (STOP, QUIT, END, REVOKE, OPT OUT, CANCEL, UNSUBSCRIBE, viết thường/lệch) —
  học cơ chế "fuzzy opt-out" ở mức quy tắc đơn giản, không cần AI.
- Quiet hours + trần tần suất đặt ở tầng hệ thống, chủ tiệm không tắt được.

Không áp:

- Tên gọi/triển khai độc quyền của Attentive (two-tap™ có bằng sáng chế) —
  chỉ học nguyên lý "khách tự gửi tin xác nhận", tự triển khai bằng chuẩn
  `sms:`/keyword thông thường.
- Cơ sở dữ liệu litigator suppression và AI tối ưu thời điểm gửi kiểu
  enterprise: chi phí/rủi ro không hợp quy mô tiệm nail $19/tháng.
- Sign-up unit tối ưu bằng AI thay đổi thời điểm/hình dạng theo hành vi:
  Polisha không có traffic website của tiệm để tối ưu; QR tại quầy thắng.

## 5. Podium & Birdeye — gần nhất với tiệm nail (local business)

### 5.1 Podium

Cơ chế đáng học:

- Thu opt-in tại mọi điểm chạm local: **sign-up page riêng theo địa điểm,
  QR code in tại cửa hàng, website popup, webchat chuyển thành SMS, tại
  POS/thanh toán, lúc xin review**; gửi link đăng ký qua email/social sẵn có
  để biến liên hệ cũ thành SMS opt-in hợp lệ.
- **Review invite bằng SMS ngay sau checkout** khi trải nghiệm còn mới +
  chuỗi nhắc tự động; inbox hợp nhất để trả lời hai chiều.
- Phân biệt **non-marketing** (nhắc hẹn, cập nhật đơn, review request — đồng ý
  có thể suy ra khi khách cho SĐT cho mục đích đó) với **marketing** (cần đồng
  ý rõ ràng, có tài liệu): ghi ngày/giờ/cách đồng ý, nêu tên tiệm + loại tin +
  tần suất + phí, opt-out dễ (STOP = dừng tất cả, REMOVE = dừng marketing).
  Tin transactional mà gắn quảng cáo thì thành marketing.
- Trách nhiệm compliance nằm ở doanh nghiệp dùng nền tảng, không phải nền tảng
  tự bảo đảm — bài học cho Polisha khi viết Terms và hướng dẫn chủ tiệm.

Áp cho Polisha:

- QR join tại quầy/gương/bàn làm móng + link trong bài đăng là kênh thu thập
  chính (đã có); bổ sung mẫu thẻ quầy song ngữ EN/VI cho chủ tiệm in, tách
  QR join (ưu đãi lần đầu) khỏi QR review (không ưu đãi) để không trộn hai
  mục đích.
- Review Booster theo nhịp Podium: lời mời ngay sau buổi hẹn (cùng ngày),
  tối đa 1 nhắc, link thẳng Google — nhưng gửi cho **mọi** khách, không lọc.
- Khách cũ từ POS/Zota/CSV: chỉ **mời** opt-in (qua kênh họ đã đồng ý hoặc tại
  quầy lần tới), không nhắn marketing trực tiếp. Trạng thái `unknown` trong
  code hiện tại là đúng; giữ nguyên, đừng "nâng cấp" hàng loạt thành confirmed.

Không áp:

- Dựa vào "đồng ý suy ra" để gửi review request/promo cho mọi số điện thoại
  có trong hệ thống: Polisha chọn chuẩn chặt hơn (chỉ `confirmed` cho
  marketing; review request cũng chỉ gửi khi có đồng ý kênh đó hoặc quan hệ
  khách hàng gần đây + opt-out rõ — cần luật sư chốt ranh giới này).
- Inbox hai chiều + thanh toán qua text + AI receptionist: ngoài wedge
  "lớp marketing cộng thêm", đấu trực diện booking/POS là điều đã quyết tránh.

### 5.2 Birdeye

Cơ chế đáng học:

- **Ba loại tin tách bạch**: Feedback (review request, khảo sát), Marketing
  (referral, khuyến mãi), Service (nhắc hẹn, yêu cầu thanh toán) — khách
  opt-out từng loại bằng từ khoá riêng (NOMKT/NOFB/NOSERV) hoặc STOP dừng tất
  cả; email có trang preference chọn từng loại hoặc dừng tất cả.
- Quản lý permission từng liên hệ, lọc theo trạng thái opt-in/out từng kênh.
- Review request tự động cùng ngày bán/thăm khám, link Google/Facebook;
  mass texting có giới hạn giờ gửi (8am–8pm) + trần tần suất + bắt buộc dòng
  opt-out; 10DLC là điều kiện carrier, opt-in phải là hành động khẳng định
  (checkbox/form), mua hàng/dùng dịch vụ **không** tự thành đồng ý nhắn tin.
- Điểm yếu để tránh học theo: nhập liên hệ hàng loạt mặc định opt-in tất cả,
  và trang mass texting thừa nhận nền tảng không tự cung cấp opt-in — tức
  công cụ gửi không thay thế việc thu thập đồng ý.

Áp cho Polisha:

- Preference theo mục đích (mục 7.3): ưu đãi/lịch trống, nhắc đặt lại,
  xin review — khách tắt một loại không mất các loại còn lại; STOP/unsubscribe
  tổng vẫn luôn thắng.
- Trần giờ gửi 9am–8pm giờ khách + trần tần suất mặc định (vd tối đa
  4 tin marketing/tháng/khách, chủ tiệm hạ thấp được, không nâng vô hạn).
- Mọi mẫu SMS do AI soạn giữ dòng opt-out (đã có trong code) và tên tiệm ở
  đầu tin.

Không áp:

- Mặc định opt-in khi import CSV/POS: ngược hoàn toàn — import = `unknown`.
- Review gating/survey lọc khách vui trước khi đưa link Google (một số công
  cụ reputation có tính năng này): Google cấm chọn lọc xin review tích cực.
- Đa địa điểm/đa nền tảng review kiểu chuỗi lớn: tiệm nail độc lập chỉ cần
  Google là chính.

## 6. Khung compliance tối thiểu (Mỹ)

### 6.1 TCPA / CTIA / carrier (SMS)

- Marketing text bằng hệ thống tự động tới di động cần **prior express written
  consent**: thoả thuận (checkbox điện tử tính là ký) nêu tên tiệm gửi, số
  nhận, loại tin marketing, và câu "consent is not a condition of purchase".
  Đồng ý không được là điều kiện mua hàng/đặt lịch.
- Disclosure tại điểm thu thập: tên chương trình/tiệm, loại tin, tần suất dự
  kiến, "msg & data rates may apply", cách opt-out (STOP), link terms/privacy
  (mobile terms). Đặt ngay trên checkbox/nút, không giấu ở footer xa.
- Opt-out: tôn trọng STOP và các từ chuẩn (QUIT, END, REVOKE, OPT OUT, CANCEL,
  UNSUBSCRIBE) cùng mọi cách rút đồng ý hợp lý; thực thi ngay (trần luật là
  10 ngày làm việc — đừng dùng trần này làm chuẩn vận hành); một tin xác nhận
  opt-out không chứa quảng cáo là được phép. Opt-out marketing = dừng mọi
  marketing call/text của tiệm đó.
- Quiet hours: không solicitation trước 8am/sau 9pm giờ địa phương của người
  nhận (một số bang chặt hơn) — Polisha đặt mặc định 9am–8pm cho an toàn.
- A2P 10DLC: số gửi business phải đăng ký brand/campaign qua nhà cung cấp;
  chưa có thì **không gửi SMS tự động** — giai đoạn hiện tại giữ copy-and-send
  cho chủ tiệm tự gửi từ số của họ tới khách đã đồng ý, kèm hướng dẫn rõ.
- Lưu hồ sơ đồng ý/opt-out đủ lâu để chứng minh (nhiều năm), gồm wording đã
  hiển thị; số đổi chủ (reassigned) là rủi ro thật với danh sách cũ — danh
  sách càng cũ càng phải mời opt-in lại thay vì nhắn thẳng.
- Luật bang (mini-TCPA như Florida, Texas, Washington, Oklahoma, Maryland,
  Pennsylvania…) có thể chặt hơn về giờ/tần suất/đăng ký — kiểm tra theo bang
  của tiệm trước khi bật gửi thật.

### 6.2 CAN-SPAM (email)

- Email thương mại phải: From/Reply-To thật và nhận diện được tiệm, subject
  không lừa, ghi rõ là quảng cáo khi là quảng cáo, **địa chỉ bưu chính thật**
  của tiệm, cách opt-out rõ ràng, tôn trọng opt-out trong 10 ngày làm việc
  (vận hành: ngay lập tức), cơ chế opt-out hoạt động ít nhất 30 ngày, không
  bán/chuyển địa chỉ đã opt-out.
- CAN-SPAM không bắt opt-in trước, nhưng Polisha giữ chuẩn opt-in + double
  opt-in email: tốt cho deliverability (Gmail/Yahoo bulk sender còn chặt hơn
  luật) và đúng lời hứa với chủ tiệm.
- Email xác nhận double opt-in và email duyệt đăng bài cho chủ tiệm là email
  giao dịch/hệ thống: không gắn quảng cáo vào, không cần unsubscribe marketing
  nhưng vẫn phải nhận diện người gửi rõ ràng.

### 6.3 Review: Google + FTC

- Google: được mời mọi khách viết review thật; **cấm** tặng tiền/giảm giá/quà
  đổi review (dù review tốt hay xấu), cấm chỉ mời khách dự đoán sẽ vui
  (selective solicitation/review gating), cấm ngăn review xấu, cấm ép viết
  tại tiệm, cấm mớm nội dung/số sao, cấm quota review cho nhân viên.
- FTC Consumer Reviews and Testimonials Rule (16 CFR Part 465, hiệu lực
  21/10/2024): cấm review giả (kể cả AI tạo), cấm trả thưởng có điều kiện theo
  cảm xúc review, cấm đè nén review xấu, insider review phải công khai quan hệ.
- Hệ quả cho Polisha: giảm giá lần đầu của trang join **không bao giờ** được
  gắn với việc viết review; QR join và QR review tách riêng; AI không soạn
  review hộ khách, chỉ soạn lời mời trung tính + trả lời review đã có.
  Lưu ý kiểm chứng code: prompt Review Booster hiện có cụm "ask every happy
  client" — nên sửa thành "ask every client the same way" cho khớp luật
  no-gating đã có ở campaign review (chỉ ghi nhận, tài liệu này không sửa code).

## 7. Thiết kế đồng ý đề xuất cho Polisha (để triển khai sau)

### 7.1 Trang join

1. Hai checkbox riêng, không tick sẵn:
   - SMS: "Yes, text me offers and openings from {Salon}. Up to 4 msgs/month.
     Msg & data rates may apply. Reply STOP to end. Consent is not a condition
     of purchase." + link Terms/Privacy.
   - Email: "Yes, email me offers and openings from {Salon}. Unsubscribe
     anytime. Consent is not a condition of purchase."
   (Bản tiếng Việt cho khách Việt; wording cuối cần luật sư duyệt.)
2. Khách chọn kênh nào thì chỉ đồng ý kênh đó; giảm giá lần đầu nhận được qua
   kênh đã chọn sau xác nhận — không ép cho cả hai.
3. Email → double opt-in link xác nhận (đã có) + tối đa 1 email nhắc xác nhận
   sau 24–48 giờ, không quảng cáo, hết hạn token rõ ràng.
4. SĐT → `pending` tới khi xác nhận OTP/reply qua nhà cung cấp SMS; trước khi
   có nhà cung cấp, trang join ưu tiên email và ghi SĐT ở trạng thái chờ xác
   nhận, không hứa gửi text.
5. Nguồn đăng ký ghi theo điểm chạm: `qr_counter`, `qr_card`, `instagram`,
   `facebook`, `google_post`, `join_page`… để chủ tiệm thấy QR nào ra khách.
6. Chống lạm dụng giữ nguyên hướng hiện tại: rate limit, honeypot, chặn email
   dùng một lần, mã duy nhất một lần có hạn, chống đăng ký hộ người khác bằng
   double opt-in.

### 7.2 Hồ sơ đồng ý (audit log)

Mỗi sự kiện lưu: tiệm, khách, kênh (sms/email), mục đích (offers / rebook /
review), trạng thái trước–sau, thời điểm, nguồn, phiên bản wording + ngôn ngữ
đã hiển thị, cách xác nhận (link email/OTP/reply keyword/checkbox), thời điểm
+ cách opt-out. Trạng thái hiện tại suy ra từ log; suppression list theo tiệm
áp cho mọi flow/campaign, kể cả nội dung copy-and-send (hiện badge cảnh báo
"chưa đồng ý" trong Rebook — đã đúng hướng).

### 7.3 Flow chuẩn (chỉ chạy khi có kênh gửi thật + đồng ý đúng kênh)

| Flow | Kích hoạt | Trần | Ghi chú |
|---|---|---|---|
| Welcome | Xác nhận opt-in | 1 tin/kênh + 1 nhắc dùng mã sau 3–5 ngày | Mã duy nhất, hạn 14–30 ngày |
| Nhắc xác nhận join | Pending 24 giờ | 1 email | Không quảng cáo, không mã |
| Sau buổi hẹn | Chủ tiệm đánh dấu đã thăm (hoặc lịch từ POS sau này) | 1 review request + tối đa 1 nhắc | Mọi khách như nhau, không ưu đãi |
| Rebook due | Quá chu kỳ dịch vụ (2–3 tuần) | 1 tin/chu kỳ | 2 giờ trống thật do chủ tiệm nhập |
| Win-back | Trôi 6–8 tuần, rồi 3+ tháng | 1 tin/tầng | Không giảm giá đại trà |
| Cancellation fill | Ghế trống thật | Nhắn danh sách chờ ngắn trước | Không blast toàn list |
| Missed-call text-back | Cuộc gọi nhỡ của số đã gọi tiệm | 1 tin trong ít phút/giờ hành chính | Chỉ số vừa gọi, không phải marketing list |

Mọi flow chung: quiet hours 9am–8pm giờ khách, trần 4 tin marketing/tháng/
khách (gộp mọi flow), dừng ngay khi khách đặt lịch/opt-out/trả lời tiêu cực.

### 7.4 Ba miền đồng ý không trộn lẫn

1. **Khách tiệm ↔ tiệm**: marketing SMS/email (playbook này).
2. **Chủ tiệm ↔ Polisha**: tài khoản, trial/billing, email hệ thống và email
   duyệt đăng bài; unsubscribe marketing của Polisha không tắt email duyệt bài
   giao dịch, và ngược lại.
3. **Chủ tiệm ↔ nền tảng đăng bài**: OAuth Meta/Google + `consentAt`/
   `autoApprove` cho tự động đăng; thu hồi một chạm, không liên quan danh sách
   khách.

### 7.5 Việc không làm (danh sách cấm của sản phẩm)

- Không mua/thuê/nhập danh sách rồi nhắn marketing; không suy ra đồng ý từ
  việc từng đặt lịch, từng cho SĐT, hay follow mạng xã hội.
- Không checkbox tick sẵn, không đăng ký ngầm, không giấu disclosure, không
  ép đồng ý để đặt lịch/nhận dịch vụ.
- Không ưu đãi đổi review, không review gating, không review giả/AI, không
  mớm 5 sao.
- Không gửi SMS tự động khi chưa có nhà cung cấp + 10DLC + mobile terms;
  không gửi ngoài quiet hours; không vượt trần tần suất vì "chiến dịch gấp".
- Không bán/chia sẻ danh sách khách giữa các tiệm; đồng ý thuộc về đúng tiệm
  đã thu thập, khách đổi tiệm là opt-in lại từ đầu.
- Không sao chép thương hiệu, tên tính năng độc quyền, giao diện hay câu chữ
  của Shopify/Klaviyo/Attentive/Podium/Birdeye; chỉ học cơ chế.

## 8. Checklist trước khi bật gửi thật

- [ ] Luật sư duyệt wording checkbox/disclosure EN+VI, mobile terms, Privacy
      (mục dữ liệu khách tiệm, nhà cung cấp SMS/email), luật bang của tiệm pilot.
- [ ] Tách checkbox SMS/email + double opt-in SMS + audit log + suppression
      dùng chung mọi flow (mục 7.1–7.2).
- [ ] Nhà cung cấp SMS có 10DLC brand/campaign cho từng tiệm (hoặc mô hình
      ISV hợp lệ), số gửi nhận reply STOP, xử lý opt-out biến thể tự động.
- [ ] Email: domain xác thực SPF/DKIM/DMARC, địa chỉ bưu chính của tiệm trong
      footer, unsubscribe một chạm + trang preference, tôn trọng opt-out ngay.
- [ ] Quiet hours theo múi giờ khách/tiệm, trần tần suất hệ thống, dừng flow
      khi khách đã đặt lịch hoặc opt-out ở bất kỳ kênh marketing nào.
- [ ] Hướng dẫn chủ tiệm song ngữ: chỉ nhắn khách `confirmed`, cách mời khách
      cũ opt-in tại quầy, không gắn giảm giá với review, cách xử lý STOP tay.
- [ ] Test thật với tiệm pilot: join QR → xác nhận → welcome/mã → rebook →
      review request → STOP/unsubscribe → kiểm tra không còn tin nào gửi tiếp.

## 9. Nguồn

Shopify:

- Popup/inline form settings, chế độ đồng ý, double opt-in pending:
  https://help.shopify.com/en/manual/promoting-marketing/create-marketing/forms-app/settings/all-forms
- Thu thập thông tin liên hệ, checkout opt-in, sửa chữ khi có abandoned reminder:
  https://help.shopify.com/en/manual/promoting-marketing/create-marketing/customer-contact-information
- Marketing automations (abandoned checkout/cart/browse, welcome, post-purchase):
  https://help.shopify.com/en/manual/promoting-marketing/create-marketing/shopify-messaging/marketing-automations/create
- Email opt-in, single vs double opt-in, popup đổi giảm giá:
  https://www.shopify.com/blog/email-opt-in-examples

Klaviyo:

- SMS consent collection (tách kênh, disclosure, double opt-in abandoned):
  https://help.klaviyo.com/hc/en-us/articles/360035056972
- US SMS cart abandonment (1 SMS, 48 giờ, đồng ý rõ ràng):
  https://help.klaviyo.com/hc/en-us/articles/4404189657755
- SMS compliance basics:
  https://help.klaviyo.com/hc/en-us/articles/7956171032091
- Flows (welcome tách kênh, winback):
  https://help.klaviyo.com/hc/en-us/articles/115002774932
- Sign-up form giảm giá theo tầng + double opt-in không hiện mã sớm:
  https://help.klaviyo.com/hc/en-us/articles/360034336572
- Mã duy nhất cho welcome/winback/abandoned:
  https://help.klaviyo.com/hc/en-us/articles/115006155388?source=search&

Attentive:

- Compliance (double opt-in, two-tap/Reply Y, audit, litigator suppression):
  https://www.attentive.com/compliance
- SMS compliance guide (TCPA prior express written consent, opt-out 10 ngày):
  https://www.attentive.com/blog/what-marketers-need-to-know-about-sms-compliance-in-the-us
- Grow SMS list (sign-up units, disclosure, không mua danh sách):
  https://www.attentive.com/blog/how-to-grow-your-sms-subscriber-list
- Two-tap + double opt-in desktop:
  https://www.attentive.com/blog/what-is-sms-delivery

Podium:

- Opt-in tools (sign-up page, QR, popup), review invite sau checkout:
  https://www.podium.com/experience/retail
- Ba cách opt-in SMS (sign-up page theo địa điểm, QR, popup):
  https://www.podium.com/whats-new/whats-new-june-2021
- SMS lead generation (opt-in tại mọi điểm chạm, ưu đãi):
  https://www.podium.com/article/sms-lead-generation
- Bulk messages: marketing vs non-marketing, ghi hồ sơ đồng ý, STOP/REMOVE:
  https://podium.my.site.com/knowledgebase/s/article/Bulk-Messages-Overview

Birdeye:

- Unsubscribe theo loại feedback/marketing/service, từ khoá NOMKT/NOFB/NOSERV:
  https://support.birdeye.com/en/articles/12654704-how-can-a-contact-unsubscribe-from-feedback-marketing-or-service-email-and-text-communications
- Quản lý permission từng liên hệ/loại tin:
  https://support.birdeye.com/en/articles/12653081-how-do-i-manage-permissions-for-contacts-added-to-my-birdeye-account
- Text compliance, 10DLC, opt-in khẳng định, mua hàng ≠ đồng ý:
  https://support.birdeye.com/en_US/birdeye-messaging/texting-opt-ins-best-practices-for-compliance-10dlc-approval-and-spam-prevention
- Business text messaging, double opt-in, review request tự động cùng ngày:
  https://birdeye.com/blog/business-text-messaging-for-marketing/
- Thu thập SĐT opt-in hợp lệ TCPA:
  https://birdeye.com/blog/sms-marketing-how-to-collect-phone-numbers-for-opt-in/

Luật & chính sách:

- FTC CAN-SPAM compliance guide:
  https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business
- FTC Consumer Reviews Rule (16 CFR Part 465) — tóm tắt luật:
  https://www.goodwinlaw.com/en/insights/publications/2024/09/alerts-practices-cldr-ftc-finalizes-rule-on-consumer-reviews
- Google review policy đối chiếu FTC (không ưu đãi, không chọn lọc khách vui):
  https://cloutly.com/blog/google-review-policy/
