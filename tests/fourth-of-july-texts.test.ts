import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FOURTH_OF_JULY_MOMENTS,
  buildFourthOfJulyTexts,
  isFourthOfJulyMoment,
} from "../src/lib/fourthOfJulyTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "red chrome, star accent, clean summer neutral",
  price: "holiday art from $55",
  partyTiming: "before the long weekend",
  holidayHours: "open July 4, 10am-2pm",
  times: "Wed 5pm or Thu 4:30pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of FOURTH_OF_JULY_MOMENTS) {
    const texts = buildFourthOfJulyTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("open July 4, 10am-2pm"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne/i.test(text),
        text,
      );
    }
    assert.ok(isFourthOfJulyMoment(moment.value));
  }
  assert.equal(isFourthOfJulyMoment("spring-break"), false);
});

test("moments do different jobs: design-vote post, regular text, holiday pair", () => {
  const post = buildFourthOfJulyTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/july|patriotic|neutral|holiday/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildFourthOfJulyTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Wed 5pm or Thu 4:30pm"), text);
    assert.ok(text.includes("red chrome, star accent, clean summer neutral"), text);
    assert.ok(text.includes("holiday art from $55"), text);
  }
  const pair = buildFourthOfJulyTexts({ ...FULL, moment: "holiday-pair" });
  for (const text of pair) {
    assert.ok(/refresh/i.test(text), text);
    assert.ok(text.includes("Wed 5pm or Thu 4:30pm"), text);
  }
});

test("blank fields never invent a price, time, hours claim or scarcity", () => {
  for (const moment of FOURTH_OF_JULY_MOMENTS) {
    const texts = buildFourthOfJulyTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|open July|closed July|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Fourth of July campaign", () => {
  assert.equal(
    activationNextHref("fourth-of-july"),
    "/app/campaigns?type=fourth_of_july_prebook",
  );
  assert.ok(freeToolSignupHref("fourth-of-july", "Luxe Nails").includes("from=fourth-of-july"));
});

test("seed shuffles deterministically", () => {
  const a = buildFourthOfJulyTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildFourthOfJulyTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildFourthOfJulyTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
