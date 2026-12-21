import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CANCELLATION_MOMENTS,
  buildCancellationTexts,
  isCancellationMoment,
} from "../src/lib/cancellationTexts.ts";

test("every moment yields three distinct, specific waitlist texts", () => {
  for (const moment of CANCELLATION_MOMENTS) {
    const texts = buildCancellationTexts({
      salon: "Luxe Nails",
      service: "gel fill",
      slot: "today 3pm",
      clientName: "Megan",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel fill"), text);
      assert.ok(text.includes("today 3pm"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // Waitlist fills are speed, not discounts.
      assert.ok(!/% off|discount/i.test(text), text);
    }
  }
});

test("defaults and seed rotation stay safe", () => {
  const texts = buildCancellationTexts({
    salon: "  ",
    service: "",
    slot: "",
    moment: "just-opened",
    seed: 1,
  });
  assert.equal(texts.length, 3);
  for (const text of texts) assert.ok(text.includes("our salon"), text);
  assert.ok(isCancellationMoment("last-call"));
  assert.ok(!isCancellationMoment("blast-everyone"));
});
