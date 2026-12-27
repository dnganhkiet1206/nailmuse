import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADD_ON_MOMENTS,
  buildAddOnTexts,
  isAddOnMoment,
} from "../src/lib/addOnTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  addOnA: "chrome finish",
  priceA: "$10",
  minutesA: "about 5 extra minutes",
  addOnB: "paraffin treatment",
  priceB: "$12",
  minutesB: "about 10 extra minutes",
  contact: "555-0100",
};

test("every moment yields three distinct complete scripts with owner facts", () => {
  for (const moment of ADD_ON_MOMENTS) {
    const texts = buildAddOnTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|beer/i.test(text),
        text,
      );
      // Both priced options with honest minutes, always.
      assert.ok(text.includes("chrome finish"), text);
      assert.ok(text.includes("$10"), text);
      assert.ok(text.includes("about 5 extra minutes"), text);
      assert.ok(text.includes("paraffin treatment"), text);
      assert.ok(text.includes("$12"), text);
      assert.ok(text.includes("about 10 extra minutes"), text);
      // The easy no protects the relationship.
      assert.ok(/totally fine|no pressure|nothing changes|your call/i.test(text), text);
    }
    assert.ok(isAddOnMoment(moment.value));
  }
  assert.equal(isAddOnMoment("standing-post"), false);
});

test("moments do different jobs: chairside script, pre-visit text, menu post", () => {
  const chair = buildAddOnTexts({ ...FULL, moment: "chairside" });
  for (const text of chair) {
    assert.ok(/mid-service|soak|top coat/i.test(text), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const pre = buildAddOnTexts({ ...FULL, moment: "pre-visit" });
  for (const text of pre) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Luxe Nails"), text);
    assert.ok(/paid at the salon/i.test(text), text);
  }
  const post = buildAddOnTexts({ ...FULL, moment: "menu-post" });
  for (const text of post) {
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
});

test("blank fields never invent a price, minutes or scarcity", () => {
  for (const moment of ADD_ON_MOMENTS) {
    const texts = buildAddOnTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(extra\s*)?minutes|only \d|spots left|chrome|paraffin/i.test(text),
        text,
      );
    }
    const post = buildAddOnTexts({ salon: "  ", moment: "menu-post" });
    for (const text of post) assert.ok(text.includes("our salon"), text);
  }
});

test("activation carries the owner into the add-on campaign", () => {
  assert.equal(activationNextHref("add-on"), "/app/campaigns?type=add_on_upsell");
  assert.ok(freeToolSignupHref("add-on", "Luxe Nails").includes("from=add-on"));
});

test("seed shuffles deterministically", () => {
  const a = buildAddOnTexts({ ...FULL, moment: "chairside", seed: 1 });
  const b = buildAddOnTexts({ ...FULL, moment: "chairside", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildAddOnTexts({ ...FULL, moment: "chairside", seed: 0 });
  assert.notDeepEqual(a, c);
});
