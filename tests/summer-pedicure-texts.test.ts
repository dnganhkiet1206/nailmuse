import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SUMMER_PEDICURE_MOMENTS,
  buildSummerPedicureTexts,
  isSummerPedicureMoment,
} from "../src/lib/summerPedicureTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "deluxe spa pedicure with gel toes",
  price: "pedicures from $45",
  tripTiming: "before your July beach trip",
  times: "Tue 11am or Thu 2pm",
  perk: "a free paraffin heel treatment",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of SUMMER_PEDICURE_MOMENTS) {
    const texts = buildSummerPedicureTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|\bcure[sd]?\b|\bheal(s|ing)?\b|treat(s|ment)? (your|the) (infection|fungus)/i.test(text),
        text,
      );
    }
    assert.ok(isSummerPedicureMoment(moment.value));
  }
  assert.equal(isSummerPedicureMoment("christmas"), false);
});

test("moments do different jobs: post, regulars first, vacation pair", () => {
  const post = buildSummerPedicureTexts({ ...FULL, moment: "sandal-post" });
  for (const text of post) {
    assert.ok(/sandal|summer|toes/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const regular = buildSummerPedicureTexts({ ...FULL, moment: "regular-text" });
  for (const text of regular) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Tue 11am or Thu 2pm"), text);
    assert.ok(text.includes("deluxe spa pedicure with gel toes"), text);
    assert.ok(text.includes("pedicures from $45"), text);
  }
  const pair = buildSummerPedicureTexts({ ...FULL, moment: "vacation-pair" });
  for (const text of pair) {
    assert.ok(/refresh|return|back|two-visit|both visits/i.test(text), text);
    assert.ok(text.includes("before your July beach trip"), text);
    assert.ok(text.includes("Tue 11am or Thu 2pm"), text);
  }
});

test("blank fields never invent a price, time, trip or scarcity", () => {
  for (const moment of SUMMER_PEDICURE_MOMENTS) {
    const texts = buildSummerPedicureTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|July|beach|only \d|spots left|paraffin|gel toes/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the summer pedicure campaign", () => {
  assert.equal(
    activationNextHref("summer-pedicure"),
    "/app/campaigns?type=summer_pedicure",
  );
  assert.ok(freeToolSignupHref("summer-pedicure", "Luxe Nails").includes("from=summer-pedicure"));
});

test("seed shuffles deterministically", () => {
  const a = buildSummerPedicureTexts({ ...FULL, moment: "regular-text", seed: 1 });
  const b = buildSummerPedicureTexts({ ...FULL, moment: "regular-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildSummerPedicureTexts({ ...FULL, moment: "regular-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
