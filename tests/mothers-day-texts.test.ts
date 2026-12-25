import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MOTHERS_DAY_MOMENTS,
  buildMothersDayTexts,
  isMothersDayMoment,
} from "../src/lib/mothersDayTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "deluxe pedicures side by side",
  price: "pedicures from $45",
  times: "Thu 11am or Fri 2pm",
  perk: "a free paraffin dip for mom",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of MOTHERS_DAY_MOMENTS) {
    const texts = buildMothersDayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off/i.test(text),
        text,
      );
    }
    assert.ok(isMothersDayMoment(moment.value));
  }
  assert.equal(isMothersDayMoment("christmas"), false);
});

test("moments do different jobs: post, first pick, week of", () => {
  const post = buildMothersDayTexts({ ...FULL, moment: "mom-and-me-post" });
  for (const text of post) {
    assert.ok(/mother/i.test(text), text);
    assert.ok(/side by side/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const firstPick = buildMothersDayTexts({ ...FULL, moment: "regular-first-pick" });
  for (const text of firstPick) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Thu 11am or Fri 2pm"), text);
    assert.ok(text.includes("deluxe pedicures side by side"), text);
    assert.ok(text.includes("pedicures from $45"), text);
  }
  const weekOf = buildMothersDayTexts({ ...FULL, moment: "week-of" });
  for (const text of weekOf) {
    assert.ok(text.includes("Thu 11am or Fri 2pm"), text);
    assert.ok(/mother/i.test(text), text);
  }
});

test("blank fields never invent a date, price, time or scarcity", () => {
  for (const moment of MOTHERS_DAY_MOMENTS) {
    const texts = buildMothersDayTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|(April|May)\s*\d|only \d|spots left|paraffin|deluxe/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the Mother's Day campaign", () => {
  assert.equal(
    activationNextHref("mothers-day"),
    "/app/campaigns?type=mothers_day_prebook",
  );
  assert.ok(freeToolSignupHref("mothers-day", "Luxe Nails").includes("from=mothers-day"));
});

test("seed shuffles deterministically", () => {
  const a = buildMothersDayTexts({ ...FULL, moment: "regular-first-pick", seed: 1 });
  const b = buildMothersDayTexts({ ...FULL, moment: "regular-first-pick", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildMothersDayTexts({ ...FULL, moment: "regular-first-pick", seed: 0 });
  assert.notDeepEqual(a, c);
});
