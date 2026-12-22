import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MISSED_CALL_MOMENTS,
  buildMissedCallTexts,
  isMissedCallMoment,
} from "../src/lib/missedCallTexts.ts";

test("every moment yields three distinct, specific, deposit-free texts", () => {
  for (const moment of MISSED_CALL_MOMENTS) {
    const texts = buildMissedCallTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      nextOpening: "today 3:30pm",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("today 3:30pm"), text);
      assert.ok(text.includes("https://book.example.com/luxe"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // Text-back saves the booking; it never asks for money up front.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off/i.test(text),
        text,
      );
    }
    assert.ok(isMissedCallMoment(moment.value));
  }
  assert.equal(isMissedCallMoment("blast-everyone"), false);
});

test("tone matches when she called", () => {
  const base = { salon: "Luxe Nails" };
  const missed = buildMissedCallTexts({ ...base, moment: "just-missed" });
  const night = buildMissedCallTexts({ ...base, moment: "after-hours" });
  const morning = buildMissedCallTexts({ ...base, moment: "next-morning" });
  assert.ok(missed.some((t) => /missed your call|couldn't pick up/i.test(t)));
  assert.ok(night.every((t) => /closed|after hours|tonight/i.test(t)));
  assert.ok(morning.some((t) => /good morning|yesterday/i.test(t)));
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildMissedCallTexts({ salon: "  ", moment: "just-missed" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => /reply here|reply with|texting is fastest/i.test(t)));
  const shuffled = buildMissedCallTexts({
    salon: "",
    moment: "just-missed",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
