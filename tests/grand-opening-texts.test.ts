import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GRAND_OPENING_MOMENTS,
  buildGrandOpeningTexts,
  isGrandOpeningMoment,
} from "../src/lib/grandOpeningTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  location: "123 Main St, Riverside",
  openingDate: "Saturday, January 10",
  services: "gel manicures, spa pedicures, nail art",
  hours: "open Mon-Sat 9am-7pm",
  perk: "a free accent nail",
  contact: "book at luxenails.example",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of GRAND_OPENING_MOMENTS) {
    const texts = buildGrandOpeningTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("123 Main St, Riverside"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|package|discount|% off/i.test(text),
        text,
      );
    }
    assert.ok(isGrandOpeningMoment(moment.value));
  }
  assert.equal(isGrandOpeningMoment("story"), false);
});

test("stages do different jobs: list first, then bookings, then open", () => {
  const soon = buildGrandOpeningTexts({ ...FULL, moment: "coming-soon" });
  for (const text of soon) {
    assert.ok(/first pick/i.test(text), text);
    assert.ok(!/bookings are open|now open|we are open/i.test(text), text);
  }
  const open = buildGrandOpeningTexts({ ...FULL, moment: "bookings-open" });
  for (const text of open) {
    assert.ok(text.includes("Saturday, January 10"), text);
    assert.ok(text.includes("a free accent nail"), text);
    assert.ok(/pay at the salon on the day/i.test(text), text);
  }
  const week = buildGrandOpeningTexts({ ...FULL, moment: "opening-week" });
  for (const text of week) {
    assert.ok(/open/i.test(text), text);
    assert.ok(text.includes("gel manicures, spa pedicures, nail art"), text);
  }
});

test("blank fields never invent a date, address, service or perk", () => {
  for (const moment of GRAND_OPENING_MOMENTS) {
    const texts = buildGrandOpeningTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/January|Main St|\d\s*(am|pm)|gel|pedicure|accent nail|only \d/i.test(text),
        text,
      );
    }
  }
});

test("seed shuffles deterministically", () => {
  const a = buildGrandOpeningTexts({ ...FULL, moment: "coming-soon", seed: 1 });
  const b = buildGrandOpeningTexts({ ...FULL, moment: "coming-soon", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildGrandOpeningTexts({ ...FULL, moment: "coming-soon", seed: 0 });
  assert.notDeepEqual(a, c);
});
