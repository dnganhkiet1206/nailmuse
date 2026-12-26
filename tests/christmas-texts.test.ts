import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CHRISTMAS_MOMENTS,
  buildChristmasTexts,
  isChristmasMoment,
} from "../src/lib/christmasTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "velvet red, gold French, clean winter nude",
  price: "holiday art from $55",
  partyTiming: "before your office party on Dec 18",
  times: "Tue 5pm or Wed 4:30pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of CHRISTMAS_MOMENTS) {
    const texts = buildChristmasTexts({ ...FULL, moment: moment.value });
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
    assert.ok(isChristmasMoment(moment.value));
  }
  assert.equal(isChristmasMoment("new-year"), false);
});

test("moments do different jobs: books-open post, regular text, December pair", () => {
  const post = buildChristmasTexts({ ...FULL, moment: "books-open" });
  for (const text of post) {
    assert.ok(/christmas|holiday|red|neutral/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildChristmasTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Tue 5pm or Wed 4:30pm"), text);
    assert.ok(text.includes("velvet red, gold French, clean winter nude"), text);
    assert.ok(text.includes("holiday art from $55"), text);
  }
  const pair = buildChristmasTexts({ ...FULL, moment: "december-pair" });
  for (const text of pair) {
    assert.ok(/december/i.test(text), text);
    assert.ok(text.includes("Tue 5pm or Wed 4:30pm"), text);
  }
});

test("blank fields never invent a price, date, time or scarcity", () => {
  for (const moment of CHRISTMAS_MOMENTS) {
    const texts = buildChristmasTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Dec 18|only \d|spots left|accent nail/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Christmas campaign", () => {
  assert.equal(
    activationNextHref("christmas"),
    "/app/campaigns?type=christmas_prebook",
  );
  assert.ok(freeToolSignupHref("christmas", "Luxe Nails").includes("from=christmas"));
});

test("seed shuffles deterministically", () => {
  const a = buildChristmasTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildChristmasTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildChristmasTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
