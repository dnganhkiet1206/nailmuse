import assert from "node:assert/strict";
import { test } from "node:test";
import {
  JANUARY_SEGMENTS,
  buildJanuaryTexts,
  isJanuarySegment,
} from "../src/lib/januaryTexts.ts";

test("every segment yields three distinct, specific, opt-out-safe texts", () => {
  for (const segment of JANUARY_SEGMENTS) {
    const texts = buildJanuaryTexts({
      salon: "Luxe Nails",
      service: "gel fill",
      timeA: "Thu Jan 8, 10am",
      timeB: "Fri Jan 9, 2pm",
      bookingLink: "https://book.example.com/luxe",
      segment: segment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel fill"), text);
      assert.ok(text.includes("Thu Jan 8, 10am"), text);
      assert.ok(text.includes("Fri Jan 9, 2pm"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 420, `${text.length}: ${text}`);
      assert.ok(!/undefined|NaN|\[object|% off|discount/i.test(text), text);
    }
    assert.ok(isJanuarySegment(segment.value));
  }
  assert.equal(isJanuarySegment("everyone"), false);
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildJanuaryTexts({
    salon: "  ",
    service: "",
    timeA: "",
    timeB: "",
    segment: "overdue-regular",
  });
  assert.ok(texts.every((t) => t.includes("our salon") && t.includes("gel manicure")));
  assert.ok(texts.every((t) => t.includes("quiet weekday morning")));
  const shuffled = buildJanuaryTexts({
    salon: "",
    service: "",
    timeA: "",
    timeB: "",
    segment: "overdue-regular",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
