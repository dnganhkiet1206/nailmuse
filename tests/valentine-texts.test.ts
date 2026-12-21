import assert from "node:assert/strict";
import { test } from "node:test";
import {
  VALENTINE_SEGMENTS,
  buildValentineTexts,
  isValentineSegment,
} from "../src/lib/valentineTexts.ts";

test("every segment yields three distinct, specific, opt-out-safe texts", () => {
  for (const segment of VALENTINE_SEGMENTS) {
    const texts = buildValentineTexts({
      salon: "Luxe Nails",
      service: "gel fill",
      timeA: "Tue Feb 10, 10am",
      timeB: "Wed Feb 11, 2pm",
      bookingLink: "https://book.example.com/luxe",
      segment: segment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel fill"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      assert.ok(!/undefined|NaN|\[object|% off|discount/i.test(text), text);
    }
    // Booking segments must carry both real times; gift-card texts sell the card.
    if (segment.value !== "gift-card-buyer") {
      for (const text of texts) {
        assert.ok(text.includes("Tue Feb 10, 10am"), text);
        assert.ok(text.includes("Wed Feb 11, 2pm"), text);
      }
    } else {
      for (const text of texts) assert.ok(/gift card/i.test(text), text);
    }
    assert.ok(isValentineSegment(segment.value));
  }
  assert.equal(isValentineSegment("everyone"), false);
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildValentineTexts({
    salon: "  ",
    service: "",
    timeA: "",
    timeB: "",
    segment: "regular-first-pick",
  });
  assert.ok(texts.every((t) => t.includes("our salon") && t.includes("gel manicure")));
  assert.ok(texts.every((t) => t.includes("quiet weekday morning")));
  const shuffled = buildValentineTexts({
    salon: "",
    service: "",
    timeA: "",
    timeB: "",
    segment: "regular-first-pick",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
