import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BIRTHDAY_MOMENTS,
  buildBirthdayTexts,
  isBirthdayMoment,
} from "../src/lib/birthdayTexts.ts";

test("every moment yields three distinct, specific, prepaid-free texts", () => {
  for (const moment of BIRTHDAY_MOMENTS) {
    const texts = buildBirthdayTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      treat: "a free accent nail",
      openTimes: "Thu 2pm or Sat 11am",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("a free accent nail"), text);
      assert.ok(text.includes("Thu 2pm or Sat 11am"), text);
      assert.ok(text.includes("https://book.example.com/luxe"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // The treat is enjoyed in the chair — never prepaid, never a gift
      // card to buy, never an invented discount.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|membership/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isBirthdayMoment(moment.value));
  }
  assert.equal(isBirthdayMoment("blast-everyone"), false);
});

test("tone matches the moment: before, birthday week, belated", () => {
  const base = { salon: "Luxe Nails" };
  const before = buildBirthdayTexts({ ...base, moment: "week-before" });
  const week = buildBirthdayTexts({ ...base, moment: "birthday-week" });
  const belated = buildBirthdayTexts({ ...base, moment: "belated" });
  assert.ok(before.every((t) => /birthday/i.test(t)));
  assert.ok(week.every((t) => /happy birthday|your week/i.test(t)));
  assert.ok(belated.every((t) => /belated|missed your birthday/i.test(t)));
  // Without a link, booking is always one reply away.
  for (const text of [...before, ...week, ...belated]) {
    assert.ok(/reply/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildBirthdayTexts({ salon: "  ", moment: "week-before" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => t.includes("birthday treat")));
  const shuffled = buildBirthdayTexts({
    salon: "",
    moment: "week-before",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
