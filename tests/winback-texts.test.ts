import assert from "node:assert/strict";
import { test } from "node:test";
import {
  WINBACK_SEGMENTS,
  buildWinbackTexts,
  isWinbackSegment,
} from "../src/lib/winbackTexts.ts";

test("every segment yields three distinct, specific, guilt-free texts", () => {
  for (const segment of WINBACK_SEGMENTS) {
    const texts = buildWinbackTexts({
      salon: "Luxe Nails",
      service: "gel fill",
      clientName: "Megan",
      timeA: "Tue 10am",
      timeB: "Thu 2pm",
      bookingLink: "https://book.example.com/luxe",
      segment: segment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel fill"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("Tue 10am"), text);
      assert.ok(text.includes("Thu 2pm"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // Win-back is timing, not discounts or guilt.
      assert.ok(
        !/undefined|NaN|\[object|% off|discount|where have you been|forgot about us/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isWinbackSegment(segment.value));
  }
  assert.equal(isWinbackSegment("everyone"), false);
});

test("tone softens as the absence grows", () => {
  const base = {
    salon: "Luxe Nails",
    service: "gel fill",
    timeA: "Tue 10am",
    timeB: "Thu 2pm",
  };
  const due = buildWinbackTexts({ ...base, segment: "just-past-cycle" });
  const gone = buildWinbackTexts({ ...base, segment: "long-gone" });
  assert.ok(due.some((t) => /due|coming up/i.test(t)));
  assert.ok(gone.every((t) => !/due|overdue|late/i.test(t)));
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildWinbackTexts({
    salon: "  ",
    service: "",
    timeA: "",
    timeB: "",
    segment: "drifted",
  });
  assert.ok(
    texts.every((t) => t.includes("our salon") && t.includes("gel manicure")),
  );
  assert.ok(texts.every((t) => t.includes("quiet weekday morning")));
  const shuffled = buildWinbackTexts({
    salon: "",
    service: "",
    timeA: "",
    timeB: "",
    segment: "drifted",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
