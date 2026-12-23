import assert from "node:assert/strict";
import { test } from "node:test";
import {
  REVIEW_REQUEST_MOMENTS,
  buildReviewRequestTexts,
  isReviewRequestMoment,
} from "../src/lib/reviewRequestTexts.ts";

test("every moment yields three distinct, honest, incentive-free texts", () => {
  for (const moment of REVIEW_REQUEST_MOMENTS) {
    const texts = buildReviewRequestTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      service: "gel-X set",
      reviewLink: "https://g.page/r/luxe/review",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("https://g.page/r/luxe/review"), text);
      assert.ok(/review/i.test(text), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // Honest ask only: no incentive, discount, gift card, deposit,
      // prepaid package, or 5-star plea — Google/FTC ban all of these,
      // and she pays at the salon, never in advance.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|membership|5[- ]?star|five[- ]?star|free service/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isReviewRequestMoment(moment.value));
  }
  assert.equal(isReviewRequestMoment("only-happy-clients"), false);
});

test("review link is only ever the owner's own — blank asks to search", () => {
  const noLink = buildReviewRequestTexts({
    salon: "Luxe Nails",
    moment: "same-day",
  });
  for (const text of noLink) {
    assert.ok(!/https?:\/\//.test(text), text);
    assert.ok(/search Luxe Nails on Google/i.test(text), text);
  }
});

test("tone matches the moment: fresh ask, grateful regular, one reminder", () => {
  const base = { salon: "Luxe Nails", reviewLink: "https://g.page/r/luxe/review" };
  const sameDay = buildReviewRequestTexts({ ...base, moment: "same-day" });
  const regular = buildReviewRequestTexts({ ...base, moment: "regular" });
  const reminder = buildReviewRequestTexts({ ...base, moment: "one-reminder" });
  assert.ok(sameDay.every((t) => /today|visit/i.test(t)));
  assert.ok(regular.every((t) => /grateful|regular|all this time|clients like you/i.test(t)));
  assert.ok(reminder.every((t) => /reminder|buried|still/i.test(t)));
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildReviewRequestTexts({ salon: "  ", moment: "same-day" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  const shuffled = buildReviewRequestTexts({
    salon: "",
    moment: "same-day",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
