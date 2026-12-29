import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRICE_HOLD_MOMENTS,
  buildPriceHoldTexts,
  isPriceHoldMoment,
} from "../src/lib/priceHoldTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  servicePlan: "Gel-X set",
  includedPlan: "it includes shaping, cuticle care and a glossy finish",
  simplerPlan: "a shorter, simpler set",
  perkPlan: "a free accent nail on us",
  times: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete replies, no banned offers", () => {
  for (const moment of PRICE_HOLD_MOMENTS) {
    const texts = buildPriceHoldTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(/same price for every|same price for everyone|price stays the same|standard price for every|same for everyone|don't do special prices|can't move the price|instead of cutting it/i.test(text), text);
      assert.ok(/reply 1 for Thu 2pm, or 2 for Sat 11am/i.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isPriceHoldMoment("cheaper-elsewhere"));
  assert.ok(!isPriceHoldMoment("price-inquiry"));
  const cheaper = buildPriceHoldTexts({ ...FULL, moment: "cheaper-elsewhere" });
  for (const text of cheaper) {
    assert.ok(/match another salon|prices vary|standard price/i.test(text), text);
    assert.ok(/Gel-X set/.test(text), text);
  }
  const regular = buildPriceHoldTexts({ ...FULL, moment: "regular-asks" });
  for (const text of regular) {
    assert.ok(/regular|friends/i.test(text), text);
    assert.ok(/first pick|hear about open chairs first|quality you come back/i.test(text), text);
  }
  const budget = buildPriceHoldTexts({ ...FULL, moment: "budget-tight" });
  for (const text of budget) {
    assert.ok(/budget|smaller ticket|version that fits|change the set/i.test(text), text);
    assert.ok(/shorter, simpler set/.test(text), text);
  }
});

test("blank fields never invent a price, inclusion, simpler set or time", () => {
  for (const moment of PRICE_HOLD_MOMENTS) {
    const texts = buildPriceHoldTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|Gel-X|cuticle|accent nail|shorter, simpler/i.test(text),
        text,
      );
      assert.ok(/reply with a day/i.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildPriceHoldTexts({
    salon: "Luxe Nails",
    includedPlan: "it includes shaping, cuticle care and a glossy finish",
    moment: "cheaper-elsewhere",
  });
  for (const text of withChips) {
    assert.ok(/cuticle care/.test(text), text);
  }
});

test("activation carries the owner into the price campaign", () => {
  assert.equal(
    activationNextHref("price-hold"),
    "/app/campaigns?type=price_increase",
  );
  assert.ok(
    freeToolSignupHref("price-hold", "Luxe Nails").includes("from=price-hold"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildPriceHoldTexts({ ...FULL, moment: "cheaper-elsewhere", seed: 1 });
  const b = buildPriceHoldTexts({ ...FULL, moment: "cheaper-elsewhere", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildPriceHoldTexts({ ...FULL, moment: "cheaper-elsewhere", seed: 0 });
  assert.notDeepEqual(a, c);
});
