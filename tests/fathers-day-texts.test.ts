import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FATHERS_DAY_MOMENTS,
  buildFathersDayTexts,
  isFathersDayMoment,
} from "../src/lib/fathersDayTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "dad-and-me pedicures, clean buffed manicure for dad",
  price: "dad-and-me pedicures $70 for two",
  partyTiming: "Father's Day weekend",
  times: "Sat 11am or Sun 10am",
  perk: "a free longer massage for dad",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of FATHERS_DAY_MOMENTS) {
    const texts = buildFathersDayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|beer|\bheal|\bcure\b|circulation|detox/i.test(text),
        text,
      );
    }
    assert.ok(isFathersDayMoment(moment.value));
  }
  assert.equal(isFathersDayMoment("mothers-day"), false);
});

test("moments do different jobs: dad-and-me post, regular text, routine pair", () => {
  const post = buildFathersDayTexts({ ...FULL, moment: "dad-and-me" });
  for (const text of post) {
    assert.ok(/father's day|dad/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildFathersDayTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Sat 11am or Sun 10am"), text);
    assert.ok(text.includes("dad-and-me pedicures, clean buffed manicure for dad"), text);
    assert.ok(text.includes("dad-and-me pedicures $70 for two"), text);
  }
  const pair = buildFathersDayTexts({ ...FULL, moment: "routine-pair" });
  for (const text of pair) {
    assert.ok(/next visit|summer|routine/i.test(text), text);
    assert.ok(text.includes("Sat 11am or Sun 10am"), text);
  }
});

test("blank fields never invent a price, time or scarcity", () => {
  for (const moment of FATHERS_DAY_MOMENTS) {
    const texts = buildFathersDayTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|only \d|spots left|free longer massage/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Father's Day campaign", () => {
  assert.equal(
    activationNextHref("fathers-day"),
    "/app/campaigns?type=fathers_day_prebook",
  );
  assert.ok(freeToolSignupHref("fathers-day", "Luxe Nails").includes("from=fathers-day"));
});

test("seed shuffles deterministically", () => {
  const a = buildFathersDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildFathersDayTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildFathersDayTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
