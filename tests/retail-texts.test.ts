import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RETAIL_MOMENTS,
  buildRetailTexts,
  isRetailMoment,
} from "../src/lib/retailTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  productPlan: "a cuticle oil pen",
  benefitPlan: "keeps cuticles from looking dry between visits",
  routinePlan: "once a day before bed",
  pricePlan: "$14 at the desk",
  contact: "555-0100",
};

test("every moment yields three distinct complete scripts, no banned offers", () => {
  for (const moment of RETAIL_MOMENTS) {
    const texts = buildRetailTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount|heal|treat|infection|cure/i.test(text),
        text,
      );
      assert.ok(/cuticle oil/i.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isRetailMoment("at-chair"));
  assert.ok(!isRetailMoment("anniversary"));
  const chair = buildRetailTexts({ ...FULL, moment: "at-chair" });
  for (const text of chair) {
    assert.ok(/just used on you|before you go|between visits/i.test(text), text);
    assert.ok(/\$14 at the desk/.test(text), text);
  }
  const kit = buildRetailTexts({ ...FULL, moment: "take-home-kit" });
  for (const text of kit) {
    assert.ok(/desk|next visit/i.test(text), text);
  }
  const refill = buildRetailTexts({ ...FULL, moment: "refill" });
  for (const text of refill) {
    assert.ok(/running low|nearly empty|finished the last one|refill/i.test(text), text);
    assert.ok(!/guilt|where have you been/i.test(text), text);
  }
});

test("blank fields never invent a product, benefit, routine or price", () => {
  for (const moment of RETAIL_MOMENTS) {
    const texts = buildRetailTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|cuticle oil|hand cream|glass|before bed|looking dry/i.test(text),
        text,
      );
      assert.ok(/take-home care/i.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildRetailTexts({
    salon: "Luxe Nails",
    productPlan: "a glass nail file",
    moment: "at-chair",
  });
  for (const text of withChips) {
    assert.ok(/glass nail file/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the retail campaign", () => {
  assert.equal(
    activationNextHref("retail"),
    "/app/campaigns?type=retail_take_home",
  );
  assert.ok(
    freeToolSignupHref("retail", "Luxe Nails").includes("from=retail"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildRetailTexts({ ...FULL, moment: "refill", seed: 1 });
  const b = buildRetailTexts({ ...FULL, moment: "refill", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildRetailTexts({ ...FULL, moment: "refill", seed: 0 });
  assert.notDeepEqual(a, c);
});
