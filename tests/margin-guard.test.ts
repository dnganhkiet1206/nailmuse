import assert from "node:assert/strict";
import test from "node:test";

const {
  computeMargin,
  marginLevel,
  maxDiscountForFloor,
  recommendedDiscount,
  SPLIT_OPTIONS,
} = await import("../src/lib/marginGuard.ts");
const { evaluateContent } = await import("../src/lib/contentGuard.ts");

// Kinh tế chia thợ (Kiệt chốt): giảm giá thì CHỦ chịu toàn bộ phần giảm,
// thợ nhận theo giá GỐC. chủ giữ = giá × (tỷ lệ chủ − %giảm).

test("khóa ví dụ $50 giảm 20%: thợ tính trên giá gốc, chủ chịu giảm", () => {
  // Khách trả $40 ở cả ba tỷ lệ.
  const cases = [
    { tech: 50, techGets: 25, ownerKeeps: 15, ownerPct: 30 },
    { tech: 60, techGets: 30, ownerKeeps: 10, ownerPct: 20 },
    { tech: 62, techGets: 31, ownerKeeps: 9, ownerPct: 18 },
  ];
  for (const c of cases) {
    const m = computeMargin({ ticket: 50, discountPercent: 20, techPercent: c.tech });
    assert.equal(m.clientPays, 40);
    assert.equal(m.techGets, c.techGets);
    assert.equal(m.ownerKeeps, c.ownerKeeps);
    assert.equal(m.ownerKeepsPercent, c.ownerPct);
    // Chủ mất đúng toàn bộ tiền giảm ($10) so với không giảm.
    assert.equal(m.ownerLossVsNoDiscount, 10);
  }
});

test("$60 giảm 10/20/30% ở 5/5, 6/4, 62/38", () => {
  const table: Record<number, Record<number, [number, number, number]>> = {
    // tech% -> discount% -> [thợ nhận, chủ giữ, chủ giữ % giá gốc]
    50: { 10: [30, 24, 40], 20: [30, 18, 30], 30: [30, 12, 20] },
    60: { 10: [36, 18, 30], 20: [36, 12, 20], 30: [36, 6, 10] },
    62: { 10: [37.2, 16.8, 28], 20: [37.2, 10.8, 18], 30: [37.2, 4.8, 8] },
  };
  for (const split of SPLIT_OPTIONS) {
    for (const d of [10, 20, 30]) {
      const m = computeMargin({ ticket: 60, discountPercent: d, techPercent: split.techPercent });
      const [tech, owner, pct] = table[split.techPercent][d];
      assert.equal(m.techGets, tech, `${split.id} -${d}% thợ`);
      assert.equal(m.ownerKeeps, owner, `${split.id} -${d}% chủ`);
      assert.equal(m.ownerKeepsPercent, pct, `${split.id} -${d}% chủ %`);
      assert.equal(m.clientPays, 60 * (1 - d / 100));
    }
  }
});

test("giảm bằng tỷ lệ chủ thì chủ về 0, giảm hơn thì âm", () => {
  assert.equal(computeMargin({ ticket: 60, discountPercent: 38, techPercent: 62 }).ownerKeeps, 0);
  assert.ok(computeMargin({ ticket: 60, discountPercent: 40, techPercent: 62 }).ownerKeeps < 0);
  assert.equal(computeMargin({ ticket: 60, discountPercent: 0, techPercent: 62 }).ownerKeeps, 22.8);
});

test("ngưỡng mặc định: chủ giữ <30% đỏ, 30–34% vàng, >=35% xanh", () => {
  assert.equal(marginLevel(8), "danger"); // 62/38 giảm 30%
  assert.equal(marginLevel(29.9), "danger");
  assert.equal(marginLevel(30), "caution");
  assert.equal(marginLevel(34), "caution");
  assert.equal(marginLevel(35), "ok");
  // Sàn chủ tự đặt 20%: giảm tối đa 30/20/18 đúng ví dụ của Kiệt.
  assert.equal(maxDiscountForFloor(50, 20), 30);
  assert.equal(maxDiscountForFloor(40, 20), 20);
  assert.equal(maxDiscountForFloor(38, 20), 18);
  // Sàn mặc định 30% chặt hơn: giảm tối đa 20/10/8.
  assert.equal(maxDiscountForFloor(50), 20);
  assert.equal(maxDiscountForFloor(40), 10);
  assert.equal(maxDiscountForFloor(38), 8);
});

test("gợi ý mức an toàn: trần 10%, bước 5%, không an toàn thì 0 (perk)", () => {
  assert.equal(recommendedDiscount(50), 10); // trần 10 dù sàn cho phép 20
  assert.equal(recommendedDiscount(40), 10);
  assert.equal(recommendedDiscount(38), 5); // sàn 30 -> tối đa 8 -> bước 5
  assert.equal(recommendedDiscount(38, 35), 0); // sàn 35 -> tối đa 3 -> perk
  assert.equal(recommendedDiscount(50, 20), 10);
  assert.equal(
    computeMargin({ ticket: 60, discountPercent: 30, techPercent: 62 }).level,
    "danger",
  );
  // 62/38 giảm 10% đã dưới sàn 30% (chủ còn 28%) — đỏ, gợi ý chỉ 5%.
  assert.equal(
    computeMargin({ ticket: 60, discountPercent: 10, techPercent: 62 }).level,
    "danger",
  );
  assert.equal(
    computeMargin({ ticket: 60, discountPercent: 10, techPercent: 60 }).level,
    "caution",
  );
  assert.equal(
    computeMargin({ ticket: 60, discountPercent: 10, techPercent: 50 }).level,
    "ok",
  );
});

test("AI guard: không tự đề xuất giảm % khi chủ chưa nhập, nhất là >10%", () => {
  const facts = "Luxe Nails gel manicure";
  for (const text of [
    "Get 20% off your first gel set at Luxe Nails!",
    "Get 10% off your first gel set at Luxe Nails!",
    "Giảm 15% cho set gel đầu tiên!",
  ]) {
    const r = evaluateContent(text, { facts, kind: "post" });
    assert.ok(r.hardFail, text);
    assert.ok(r.violations.some((v) => v.kind.startsWith("discount")), text);
  }
  // Chủ đã nhập offer thì AI dùng đúng nguyên văn được, kể cả >10%.
  const ownerFacts = "Luxe Nails offer: 20% off first visit";
  const ok = evaluateContent("First visits get 20% off at Luxe Nails — gel sets await!", {
    facts: ownerFacts,
    kind: "post",
  });
  assert.ok(!ok.violations.some((v) => v.kind.startsWith("discount")));
  // Chủ nhập 10% nhưng AI tự nâng lên 25% vẫn bị chặn.
  const raised = evaluateContent("Get 25% off your gel set at Luxe Nails!", {
    facts: "Luxe Nails offer: 10% off first visit",
    kind: "post",
  });
  assert.ok(raised.hardFail);
  // Perk không giảm % thì qua.
  const perk = evaluateContent(
    "New here? Enjoy a free accent nail with your first gel set at Luxe Nails.",
    { facts, kind: "post" },
  );
  assert.ok(!perk.violations.some((v) => v.kind.startsWith("discount")));
});
