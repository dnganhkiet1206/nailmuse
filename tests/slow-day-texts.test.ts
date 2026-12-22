import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SLOW_DAY_MOMENTS,
  buildSlowDayTexts,
  isSlowDayMoment,
} from "../src/lib/slowDayTexts.ts";

test("every moment yields three distinct, specific, prepaid-free texts", () => {
  for (const moment of SLOW_DAY_MOMENTS) {
    const texts = buildSlowDayTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      perk: "a free accent nail",
      window: "Tue–Thu 12–3pm",
      openTimes: "Tue 1pm or Wed 12:30pm",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("a free accent nail"), text);
      assert.ok(text.includes("Tue–Thu 12–3pm"), text);
      assert.ok(text.includes("Tue 1pm or Wed 12:30pm"), text);
      assert.ok(text.includes("https://book.example.com/luxe"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // The perk is enjoyed in the chair inside the quiet window — never
      // prepaid, never a package/gift card, never a price slash.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|membership|package/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isSlowDayMoment(moment.value));
  }
  assert.equal(isSlowDayMoment("blast-everyone"), false);
});

test("tone matches the moment: quiet window, lunch break, bring a friend", () => {
  const base = { salon: "Luxe Nails" };
  const quiet = buildSlowDayTexts({ ...base, moment: "quiet-window" });
  const lunch = buildSlowDayTexts({ ...base, moment: "lunch-break" });
  const friend = buildSlowDayTexts({ ...base, moment: "bring-a-friend" });
  assert.ok(quiet.every((t) => /weekday|quiet|calm/i.test(t)));
  assert.ok(lunch.every((t) => /lunch|midday|break/i.test(t)));
  assert.ok(friend.every((t) => /friend|two chairs|both/i.test(t)));
  // Without a link, booking is always one reply away.
  for (const text of [...quiet, ...lunch, ...friend]) {
    assert.ok(/reply/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildSlowDayTexts({ salon: "  ", moment: "quiet-window" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => t.includes("extra treat")));
  assert.ok(texts.every((t) => t.includes("quiet weekday hours")));
  const shuffled = buildSlowDayTexts({
    salon: "",
    moment: "quiet-window",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
