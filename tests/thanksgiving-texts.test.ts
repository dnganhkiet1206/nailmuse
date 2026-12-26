import assert from "node:assert/strict";
import { test } from "node:test";
import {
  THANKSGIVING_MOMENTS,
  buildThanksgivingTexts,
  isThanksgivingMoment,
} from "../src/lib/thanksgivingTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "cranberry gloss, espresso, clean nude with gold",
  price: "fall art from $55",
  partyTiming: "before you travel on Nov 25",
  times: "Mon 5pm or Tue 4:30pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of THANKSGIVING_MOMENTS) {
    const texts = buildThanksgivingTexts({ ...FULL, moment: moment.value });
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
    assert.ok(isThanksgivingMoment(moment.value));
  }
  assert.equal(isThanksgivingMoment("christmas"), false);
});

test("moments do different jobs: design-vote post, regular text, December lock", () => {
  const post = buildThanksgivingTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/thanksgiving|november|cranberry|nude/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildThanksgivingTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Mon 5pm or Tue 4:30pm"), text);
    assert.ok(text.includes("cranberry gloss, espresso, clean nude with gold"), text);
    assert.ok(text.includes("fall art from $55"), text);
  }
  const pair = buildThanksgivingTexts({ ...FULL, moment: "december-lock" });
  for (const text of pair) {
    assert.ok(/december/i.test(text), text);
    assert.ok(text.includes("Mon 5pm or Tue 4:30pm"), text);
  }
});

test("blank fields never invent a price, date, time or scarcity", () => {
  for (const moment of THANKSGIVING_MOMENTS) {
    const texts = buildThanksgivingTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Nov 25|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Thanksgiving campaign", () => {
  assert.equal(
    activationNextHref("thanksgiving"),
    "/app/campaigns?type=thanksgiving_prebook",
  );
  assert.ok(freeToolSignupHref("thanksgiving", "Luxe Nails").includes("from=thanksgiving"));
});

test("seed shuffles deterministically", () => {
  const a = buildThanksgivingTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildThanksgivingTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildThanksgivingTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
