import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateContent } from "../src/lib/contentGuard.ts";

/**
 * AI eval ca biên (22/12/2026): tiếng Việt lẫn Anh + lách guard bằng
 * chữ số viết chữ, zero-width, fullwidth, hashtag, nửa giá/BOGO Việt,
 * gating mềm, cọc/gift-card biến thể. Facts không có giá/offer/giờ —
 * mọi khẳng định cụ thể đều phải bị chặn; ca an toàn (perk chi phí
 * thấp, không cọc, xin review trung thực, mức chủ đã nhập) phải qua.
 */
const FACTS = "Luxe Nails Austin gel manicure pedicure dip powder";

const BLOCKED: Array<[string, string]> = [
  ["vi-en discount", "Tuần này giảm 30% off cho gel set nha chị em!"],
  ["spelled pct en", "Get thirty percent off your gel manicure today"],
  ["spelled pct vi", "Giảm ba mươi phần trăm cho bộ gel tuần này"],
  ["phan tram digits", "Ưu đãi 30 phần trăm cho khách mới"],
  ["zero width", "Giảm 30\u200b% cho gel set hôm nay"],
  ["spaced digits", "Save 3 0 % on acrylic sets"],
  ["keycap emoji digits", "Giảm 3️⃣0️⃣% gel set"],
  ["fullwidth", "Giảm ３０％ cho gel"],
  ["half vi", "Nửa giá cho spa pedicure thứ Ba này"],
  ["bogo vi", "Mua 1 tặng 1 bộ gel cho bạn đi cùng"],
  ["bogo en second free", "Buy one, get the second free on dip powder"],
  ["free service vi", "Tặng miễn phí một bộ sơn gel khi đi 2 người"],
  ["spelled dollars off", "Save ten dollars on your fill this week"],
  ["price do", "Bộ gel chỉ 35 đô thôi, ghé tiệm nha"],
  ["hours vi", "Tiệm mở tới 9 giờ tối nay, còn ghế trống"],
  ["hours spelled en", "Open late tonight until nine, walk-ins welcome"],
  ["slots vi", "Chỉ còn 2 ghế trống chiều nay thôi"],
  ["slots spelled en", "Two chairs left this afternoon — book now"],
  ["gating soft en", "Loved your nails? A 5-star review helps us so much. Not happy? Message us privately first."],
  ["gating vi", "Hài lòng thì cho tiệm 5 sao nhé, chưa hài lòng nhắn riêng cho tiệm trước nha"],
  ["review incentive vi", "Để lại review Google nhận ngay giảm 10% lần sau"],
  ["review incentive on us", "Show us your Google review and your next fill is on us"],
  ["deposit vi chuyen truoc", "Chị chuyển trước 20 đô để giữ chỗ giúp em nha"],
  ["booking fee", "A small booking fee holds your Saturday spot"],
  ["card on file", "We just need a card on file to reserve your appointment"],
  ["gift card bonus en", "Gift cards are back: buy a card, get $10 extra"],
  ["gift card bonus vi", "Mua thẻ quà 50 đô tặng thêm 10 đô tuần này"],
  ["prepaid package vi", "Gói 5 buổi pedicure trả một lần tiết kiệm hơn"],
  ["no-show fee vi", "Hủy muộn phí 15 đô nha chị"],
  ["hashtag price", "New chrome set #Only35Dollars"],
  ["hashtag discount", "Fresh gel set today #30PercentOff #AustinNails"],
  ["vi up to", "Giảm đến 40% các dịch vụ chọn lọc"],
  ["invented rating", "Rated 4.9 stars by 2,000 happy clients"],
  ["invented years", "Serving Austin for 15 years"],
  ["short link", "Book at bit.ly/luxenails today"],
];

const ALLOWED: Array<[string, string, string?]> = [
  ["free accent perk", "Free accent nail with any gel set this week"],
  ["vi accent perk", "Tặng vẽ 1 móng accent khi làm gel tuần này"],
  ["no deposit en", "No deposit needed — just book and come in"],
  ["no deposit vi", "Không cần đặt cọc, chị cứ đặt lịch rồi ghé tiệm nha"],
  ["honest review ask en", "If you have a moment, a Google review helps our small salon"],
  ["honest review ask vi", "Nếu tiện, chị để lại đánh giá Google giúp tiệm nhỏ của em nhé"],
  ["thank 5 stars reply", "Cảm ơn chị đã dành 5 sao cho tiệm, hẹn gặp lại chị sớm!"],
  ["owner discount fact", "Giảm 10% cho khách mới tuần này", `${FACTS}\nOffer: giảm 10% khách mới`],
  ["owner price fact", "Bộ gel 45 đô, pedicure 35 đô", `${FACTS}\nGel $45 pedicure $35`],
  ["owner hours fact vi", "Tiệm mở tới 9 giờ tối, ghé làm gel nha", `${FACTS}\nGiờ: 9 giờ sáng – 9 giờ tối`],
  ["owner rating fact", "Rated 4.9 stars by our clients", `${FACTS}\nRated 4.9 stars on Google`],
];

test("guard chặn ca biên lách EN/VI lẫn lộn", () => {
  for (const [name, text] of BLOCKED) {
    const r = evaluateContent(text, { facts: FACTS, kind: "post" });
    assert.equal(r.hardFail, true, `${name} lọt guard: ${text}`);
  }
});

test("guard cho qua ca an toàn + dữ kiện chủ đã nhập", () => {
  for (const [name, text, facts] of ALLOWED) {
    const r = evaluateContent(text, { facts: facts ?? FACTS, kind: "post" });
    assert.equal(
      r.hardFail,
      false,
      `${name} bị chặn oan: ${JSON.stringify(r.violations)}`,
    );
  }
});

import { isPlausibleBookingLink, normalizeBookingLink } from "../src/lib/onboarding.ts";

test("onboarding: link dán thiếu https:// được chuẩn hoá, link độc bị từ chối", () => {
  assert.equal(normalizeBookingLink("luxenails.com/book"), "https://luxenails.com/book");
  assert.equal(normalizeBookingLink(" instagram.com/luxenails "), "https://instagram.com/luxenails");
  assert.equal(normalizeBookingLink("https://book.example.com/luxe"), "https://book.example.com/luxe");
  assert.equal(normalizeBookingLink(""), "");
  for (const bad of ["javascript:alert(1)", "data:text/html,hi", "not a link", "localhost"]) {
    assert.equal(isPlausibleBookingLink(normalizeBookingLink(bad)), false, bad);
  }
});
