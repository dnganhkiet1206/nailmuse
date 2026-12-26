import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MEMORIAL_DAY_MOMENTS,
  buildMemorialDayTexts,
  isMemorialDayMoment,
} from "../src/lib/memorialDayTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "bright coral, sandal-ready pedicure, clean neutral",
  price: "summer art from $55",
  partyTiming: "before the long weekend",
  holidayHours: "open Memorial Day, 10am-5pm",
  times: "Fri 5pm or Sat 11am",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of MEMORIAL_DAY_MOMENTS) {
    const texts = buildMemorialDayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("open Memorial Day, 10am-5pm"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|happy memorial|party/i.test(text),
        text,
      );
    }
    assert.ok(isMemorialDayMoment(moment.value));
  }
  assert.equal(isMemorialDayMoment("spring-break"), false);
});

test("moments do different jobs: design-vote post, regular text, routine pair", () => {
  const post = buildMemorialDayTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/memorial day|summer|holiday/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildMemorialDayTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Fri 5pm or Sat 11am"), text);
    assert.ok(text.includes("bright coral, sandal-ready pedicure, clean neutral"), text);
    assert.ok(text.includes("summer art from $55"), text);
  }
  const pair = buildMemorialDayTexts({ ...FULL, moment: "routine-pair" });
  for (const text of pair) {
    assert.ok(/june|summer|routine/i.test(text), text);
    assert.ok(text.includes("Fri 5pm or Sat 11am"), text);
  }
});

test("blank fields never invent a price, time, hours claim or scarcity", () => {
  for (const moment of MEMORIAL_DAY_MOMENTS) {
    const texts = buildMemorialDayTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|open Memorial|closed Memorial|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Memorial Day campaign", () => {
  assert.equal(
    activationNextHref("memorial-day"),
    "/app/campaigns?type=memorial_day_prebook",
  );
  assert.ok(freeToolSignupHref("memorial-day", "Luxe Nails").includes("from=memorial-day"));
});

test("seed shuffles deterministically", () => {
  const a = buildMemorialDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildMemorialDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildMemorialDayTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
