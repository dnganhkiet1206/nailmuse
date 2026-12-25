import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HALLOWEEN_MOMENTS,
  buildHalloweenTexts,
  isHalloweenMoment,
} from "../src/lib/halloweenTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "tiny ghosts, matte black, tortoiseshell",
  price: "Halloween art from $55",
  partyTiming: "before your party on Oct 31",
  times: "Thu 5pm or Fri 4:30pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of HALLOWEEN_MOMENTS) {
    const texts = buildHalloweenTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|gore|blood/i.test(text),
        text,
      );
    }
    assert.ok(isHalloweenMoment(moment.value));
  }
  assert.equal(isHalloweenMoment("christmas"), false);
});

test("moments do different jobs: vote post, regular text, refresh pair", () => {
  const post = buildHalloweenTexts({ ...FULL, moment: "design-vote" });
  for (const text of post) {
    assert.ok(/halloween|october|spooky|fall/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildHalloweenTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Thu 5pm or Fri 4:30pm"), text);
    assert.ok(text.includes("tiny ghosts, matte black, tortoiseshell"), text);
    assert.ok(text.includes("Halloween art from $55"), text);
  }
  const pair = buildHalloweenTexts({ ...FULL, moment: "refresh-pair" });
  for (const text of pair) {
    assert.ok(/refresh|november/i.test(text), text);
    assert.ok(text.includes("Thu 5pm or Fri 4:30pm"), text);
  }
});

test("blank fields never invent a price, date, time or scarcity", () => {
  for (const moment of HALLOWEEN_MOMENTS) {
    const texts = buildHalloweenTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Oct 31|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Halloween campaign", () => {
  assert.equal(
    activationNextHref("halloween"),
    "/app/campaigns?type=halloween_prebook",
  );
  assert.ok(freeToolSignupHref("halloween", "Luxe Nails").includes("from=halloween"));
});

test("seed shuffles deterministically", () => {
  const a = buildHalloweenTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildHalloweenTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildHalloweenTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
