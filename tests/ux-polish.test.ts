import test from "node:test";
import assert from "node:assert/strict";
import { passwordResetEmail, verificationEmail } from "../src/lib/emailTemplates.ts";
import { hasSalonCore, hasSalonIdentity } from "../src/lib/profile.ts";
import { REVIEW_SAMPLES } from "../src/lib/reviewSamples.ts";
import { getLandingDictionary } from "../src/lib/i18n.ts";
import { getMetaDictionary } from "../src/lib/messages/meta.ts";
import { noticeText } from "../src/lib/messages/common.ts";

const LINK = "https://polisha.example/verify-email?token=abc123";

test("transactional emails follow recipient locale and keep the link intact", () => {
  const enVerify = verificationEmail("en", LINK, 24);
  assert.equal(enVerify.subject, "Verify your Polisha AI email");
  assert.ok(enVerify.text.includes(LINK));
  assert.ok(enVerify.text.includes("24 hours"));

  const viVerify = verificationEmail("vi", LINK, 24);
  assert.equal(viVerify.subject, "Xác minh email Polisha AI của bạn");
  assert.ok(viVerify.text.includes(LINK));
  assert.ok(viVerify.text.includes("24 giờ"));
  assert.ok(!viVerify.text.includes("Verify your Polisha AI email"));
  assert.ok(!viVerify.text.includes("If you did not create"));

  const resetLink = "https://polisha.example/reset-password?token=xyz";
  const enReset = passwordResetEmail("en", resetLink, 60);
  assert.equal(enReset.subject, "Reset your Polisha AI password");
  assert.ok(enReset.text.includes(resetLink));

  const viReset = passwordResetEmail("vi", resetLink, 60);
  assert.equal(viReset.subject, "Đặt lại mật khẩu Polisha AI của bạn");
  assert.ok(viReset.text.includes(resetLink));
  assert.ok(viReset.text.includes("60 phút"));
  assert.ok(!viReset.text.includes("If you did not ask"));
});

test("salon profile helpers ignore whitespace and check the right fields", () => {
  const base = { salonName: "Luxe Nails", services: "Gel-X, pedicure", bookingLink: "https://book.example" };
  assert.equal(hasSalonCore(base), true);
  assert.equal(hasSalonIdentity(base), true);
  assert.equal(hasSalonCore({ ...base, salonName: "   " }), false);
  assert.equal(hasSalonIdentity({ ...base, salonName: "   " }), false);
  assert.equal(hasSalonCore({ ...base, services: "  " }), false);
  // Reviews only need name + booking link; services are not required there.
  const withoutServices = { ...base, services: "" };
  assert.equal(hasSalonIdentity(withoutServices), true);
  assert.equal(hasSalonCore(withoutServices), false);
  assert.equal(hasSalonIdentity({ ...base, bookingLink: " " }), false);
});

test("review samples are clearly fictional and fit the reply API limits", () => {
  assert.deepEqual(
    REVIEW_SAMPLES.map((s) => s.id),
    ["happy", "unhappy"],
  );
  for (const sample of REVIEW_SAMPLES) {
    assert.ok(Number.isInteger(sample.rating) && sample.rating >= 1 && sample.rating <= 5);
    assert.ok(sample.reviewerName.length > 0 && sample.reviewerName.length <= 60);
    assert.ok(sample.reviewText.length >= 5 && sample.reviewText.length <= 1200);
  }
  const happy = REVIEW_SAMPLES.find((s) => s.id === "happy")!;
  const unhappy = REVIEW_SAMPLES.find((s) => s.id === "unhappy")!;
  assert.ok(happy.rating >= 4);
  assert.ok(unhappy.rating < 4);
  assert.ok(REVIEW_SAMPLES.some((s) => /sample/i.test(s.reviewerName) || /sample/i.test(s.reviewText)));
});

test("landing copy says auto-posting needs owner permission and email approval by default", () => {
  const enFaq = getLandingDictionary("en").faq.items;
  const viFaq = getLandingDictionary("vi").faq.items;
  const enAuto = enFaq.find((item) => /automatically/i.test(item.q));
  const viAuto = viFaq.find((item) => /tự đăng/i.test(item.q));
  assert.ok(enAuto && /Only with your permission/.test(enAuto.a));
  assert.ok(enAuto && /email you before/.test(enAuto.a));
  assert.ok(viAuto && /Chỉ khi bạn đồng ý/.test(viAuto.a));
  assert.ok(viAuto && /email xác nhận/.test(viAuto.a));
});

test("generation notices are localized in Vietnamese and unknown notices pass through", () => {
  const templateNotice =
    "Written with Polisha AI's built-in nail salon templates. Every line is editable before you post.";
  assert.equal(noticeText("en", templateNotice), templateNotice);
  assert.equal(
    noticeText("vi", templateNotice),
    "Được viết bằng mẫu soạn sẵn cho tiệm nail của Polisha AI. Bạn có thể sửa mọi dòng trước khi đăng.",
  );
  assert.ok(
    noticeText(
      "vi",
      "Live AI writing was unavailable just now, so we used built-in templates instead. You can edit every line before posting.",
    ).startsWith("Tính năng viết bằng AI"),
  );
  assert.ok(
    noticeText(
      "vi",
      "Live AI writing was unavailable or didn't pass our safety check just now, so we used a safe built-in template instead. You can edit it before posting.",
    ).includes("kiểm tra an toàn"),
  );
  assert.equal(noticeText("vi", "Some brand-new server notice."), "Some brand-new server notice.");
});

test("SEO titles are localized for Vietnamese while English stays the default", () => {
  const en = getMetaDictionary("en");
  const vi = getMetaDictionary("vi");
  assert.equal(en.overview, "Overview");
  assert.equal(vi.overview, "Tổng quan");
  assert.equal(en.contentCalendar, "Content calendar");
  assert.equal(vi.contentCalendar, "Lịch nội dung");
  assert.equal(en.reviewReplies, "Review replies");
  assert.equal(vi.reviewReplies, "Trả lời đánh giá");
  assert.equal(en.rebook, "Rebook reminders");
  assert.equal(vi.rebook, "Nhắc khách quay lại");
  assert.notEqual(getLandingDictionary("en").meta.title, getLandingDictionary("vi").meta.title);
});
