import assert from "node:assert/strict";
import { test } from "node:test";
import {
  LABOR_DAY_MOMENTS,
  buildLaborDayTexts,
  isLaborDayMoment,
} from "../src/lib/laborDayTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "espresso, cranberry, last bright coral",
  price: "fall art from $55",
  partyTiming: "before the long weekend",
  holidayHours: "open Labor Day, 10am-5pm",
  times: "Fri 5pm or Sat 11am",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of LABOR_DAY_MOMENTS) {
    const texts = buildLaborDayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("open Labor Day, 10am-5pm"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne/i.test(text),
        text,
      );
    }
    assert.ok(isLaborDayMoment(moment.value));
  }
  assert.equal(isLaborDayMoment("spring-break"), false);
});

test("moments do different jobs: design-vote post, regular text, routine pair", () => {
  const post = buildLaborDayTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/labor day|summer|fall|holiday/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildLaborDayTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Fri 5pm or Sat 11am"), text);
    assert.ok(text.includes("espresso, cranberry, last bright coral"), text);
    assert.ok(text.includes("fall art from $55"), text);
  }
  const pair = buildLaborDayTexts({ ...FULL, moment: "routine-pair" });
  for (const text of pair) {
    assert.ok(/september|routine/i.test(text), text);
    assert.ok(text.includes("Fri 5pm or Sat 11am"), text);
  }
});

test("blank fields never invent a price, time, hours claim or scarcity", () => {
  for (const moment of LABOR_DAY_MOMENTS) {
    const texts = buildLaborDayTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|open Labor|closed Labor|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Labor Day campaign", () => {
  assert.equal(
    activationNextHref("labor-day"),
    "/app/campaigns?type=labor_day_prebook",
  );
  assert.ok(freeToolSignupHref("labor-day", "Luxe Nails").includes("from=labor-day"));
});

test("seed shuffles deterministically", () => {
  const a = buildLaborDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildLaborDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildLaborDayTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
