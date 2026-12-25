import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TAX_REFUND_MOMENTS,
  buildTaxRefundTexts,
  isTaxRefundMoment,
} from "../src/lib/taxRefundTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  upgrade: "a full set instead of a fill",
  priceDifference: "$15 more than a fill",
  times: "Thu 2pm or Sat 11am",
  perk: "a free nail-art accent",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of TAX_REFUND_MOMENTS) {
    const texts = buildTaxRefundTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("a full set instead of a fill"), text);
      assert.ok(text.includes("$15 more than a fill"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off/i.test(text),
        text,
      );
      // Tasteful: never promise refund timing/amounts, never tax advice.
      assert.ok(
        !/your refund (is|will|has)|refund (arrives|lands|hits)|check your (bank|account)|file your taxes|tax advice/i.test(text),
        text,
      );
    }
    assert.ok(isTaxRefundMoment(moment.value));
  }
  assert.equal(isTaxRefundMoment("christmas"), false);
});

test("moments do different jobs: post, regular upgrade, two chairs", () => {
  const post = buildTaxRefundTexts({ ...FULL, moment: "treat-yourself-post" });
  for (const text of post) {
    assert.ok(/treat-yourself|treat yourself/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
    assert.ok(!text.includes("Thu 2pm"), text);
  }
  const regular = buildTaxRefundTexts({ ...FULL, moment: "regular-upgrade" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Thu 2pm or Sat 11am"), text);
    assert.ok(/upgrade|instead of the usual|sensible version/i.test(text), text);
  }
  const friend = buildTaxRefundTexts({ ...FULL, moment: "bring-a-friend" });
  for (const text of friend) {
    assert.ok(text.includes("Thu 2pm or Sat 11am"), text);
    assert.ok(/friend|favorite person/i.test(text), text);
    assert.ok(/side by side|two chairs/i.test(text), text);
  }
});

test("blank fields never invent a price, time, date or scarcity", () => {
  for (const moment of TAX_REFUND_MOMENTS) {
    const texts = buildTaxRefundTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|(Feb(ruary)?|March)\s*\d|only \d|full set|deluxe/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the tax-refund campaign", () => {
  assert.equal(activationNextHref("tax-refund"), "/app/campaigns?type=tax_refund");
  assert.ok(freeToolSignupHref("tax-refund", "Luxe Nails").includes("from=tax-refund"));
});

test("seed shuffles deterministically", () => {
  const a = buildTaxRefundTexts({ ...FULL, moment: "regular-upgrade", seed: 1 });
  const b = buildTaxRefundTexts({ ...FULL, moment: "regular-upgrade", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTaxRefundTexts({ ...FULL, moment: "regular-upgrade", seed: 0 });
  assert.notDeepEqual(a, c);
});
