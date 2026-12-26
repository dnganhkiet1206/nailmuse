import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SPRING_BREAK_MOMENTS,
  buildSpringBreakTexts,
  isSpringBreakMoment,
} from "../src/lib/springBreakTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "pastel chrome, coral gloss, clean spring neutral",
  price: "spring art from $55",
  partyTiming: "before you leave on Mar 14",
  times: "Wed 5pm or Thu 4:30pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of SPRING_BREAK_MOMENTS) {
    const texts = buildSpringBreakTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne/i.test(text),
        text,
      );
    }
    assert.ok(isSpringBreakMoment(moment.value));
  }
  assert.equal(isSpringBreakMoment("thanksgiving"), false);
});

test("moments do different jobs: design-vote post, regular text, trip pair", () => {
  const post = buildSpringBreakTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/spring|pastel|neutral|trip/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildSpringBreakTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Wed 5pm or Thu 4:30pm"), text);
    assert.ok(text.includes("pastel chrome, coral gloss, clean spring neutral"), text);
    assert.ok(text.includes("spring art from $55"), text);
  }
  const pair = buildSpringBreakTexts({ ...FULL, moment: "trip-pair" });
  for (const text of pair) {
    assert.ok(/refresh/i.test(text), text);
    assert.ok(text.includes("Wed 5pm or Thu 4:30pm"), text);
  }
});

test("blank fields never invent a price, date, time or scarcity", () => {
  for (const moment of SPRING_BREAK_MOMENTS) {
    const texts = buildSpringBreakTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Mar 14|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the spring break campaign", () => {
  assert.equal(
    activationNextHref("spring-break"),
    "/app/campaigns?type=spring_break_prebook",
  );
  assert.ok(freeToolSignupHref("spring-break", "Luxe Nails").includes("from=spring-break"));
});

test("seed shuffles deterministically", () => {
  const a = buildSpringBreakTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildSpringBreakTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildSpringBreakTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
