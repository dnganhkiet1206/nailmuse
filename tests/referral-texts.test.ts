import assert from "node:assert/strict";
import { test } from "node:test";
import {
  REFERRAL_MOMENTS,
  buildReferralTexts,
  isReferralMoment,
} from "../src/lib/referralTexts.ts";

test("every moment yields three distinct, specific, prepaid-free texts", () => {
  for (const moment of REFERRAL_MOMENTS) {
    const texts = buildReferralTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      perk: "$10 off",
      friendName: "Rachel",
      openTimes: "Thu 2pm or Fri 11am",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("$10 off"), text);
      assert.ok(text.includes("Thu 2pm or Fri 11am"), text);
      assert.ok(text.includes("https://book.example.com/luxe"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // The thank-you is enjoyed in the chair — never prepaid, never a
      // package/gift card, and no amount is invented for the owner.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|package/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isReferralMoment(moment.value));
  }
  assert.equal(isReferralMoment("blast-everyone"), false);
});

test("tone matches the moment: timed ask, two chairs, thank-you loop", () => {
  const base = { salon: "Luxe Nails", clientName: "Megan" };
  const ask = buildReferralTexts({ ...base, moment: "compliment-window" });
  const together = buildReferralTexts({ ...base, moment: "bring-a-friend" });
  const thanks = buildReferralTexts({
    ...base,
    friendName: "Rachel",
    moment: "thank-you",
  });
  // The ask carries its own tracking: mention her name at booking.
  assert.ok(ask.every((t) => /mention your name, Megan/i.test(t)));
  assert.ok(ask.every((t) => /both/i.test(t)));
  assert.ok(together.every((t) => /friend|side by side|both/i.test(t)));
  assert.ok(thanks.every((t) => t.includes("Rachel")));
  assert.ok(thanks.every((t) => /thank/i.test(t)));
  // Without a link, booking is always one reply away.
  for (const text of [...ask, ...together, ...thanks]) {
    assert.ok(/reply/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildReferralTexts({ salon: "  ", moment: "thank-you" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => t.includes("thank-you treat")));
  assert.ok(texts.every((t) => t.includes("your friend")));
  // No invented discount amount when the owner wrote none.
  assert.ok(texts.every((t) => !/\$\d|% off/.test(t)));
  const shuffled = buildReferralTexts({
    salon: "",
    moment: "thank-you",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
