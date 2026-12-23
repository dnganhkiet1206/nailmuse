import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FIRST_VISIT_MOMENTS,
  buildFirstVisitTexts,
  isFirstVisitMoment,
} from "../src/lib/firstVisitTexts.ts";

test("every moment yields three distinct, specific, prepaid-free texts", () => {
  for (const moment of FIRST_VISIT_MOMENTS) {
    const texts = buildFirstVisitTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      service: "gel manicure",
      openTimes: "Thu 2pm or Sat 11am",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("gel manicure"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // She pays at the salon — never a deposit, prepayment, gift card,
      // membership, or an invented discount to win visit two.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|membership/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isFirstVisitMoment(moment.value));
  }
  assert.equal(isFirstVisitMoment("blast-everyone"), false);
});

test("tone matches the moment: thank, invite back, warm hello", () => {
  const base = { salon: "Luxe Nails", openTimes: "Thu 2pm or Sat 11am" };
  const dayAfter = buildFirstVisitTexts({ ...base, moment: "day-after" });
  const second = buildFirstVisitTexts({ ...base, moment: "second-visit" });
  const quiet = buildFirstVisitTexts({ ...base, moment: "gone-quiet" });
  assert.ok(dayAfter.every((t) => /thank/i.test(t)));
  // The day-after text is a care check, not a sales push: no open times.
  assert.ok(dayAfter.every((t) => !t.includes("Thu 2pm")));
  assert.ok(second.every((t) => t.includes("Thu 2pm or Sat 11am")));
  assert.ok(quiet.every((t) => /no rush|whenever|happy to see you/i.test(t)));
  // Without a link, booking is always one reply away.
  for (const text of [...second, ...quiet]) {
    assert.ok(/reply/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildFirstVisitTexts({ salon: "  ", moment: "second-visit" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => t.includes("your nails")));
  const shuffled = buildFirstVisitTexts({
    salon: "",
    moment: "second-visit",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
