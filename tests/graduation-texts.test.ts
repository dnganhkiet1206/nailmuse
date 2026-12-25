import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GRADUATION_MOMENTS,
  buildGraduationTexts,
  isGraduationMoment,
} from "../src/lib/graduationTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  ceremonyDate: "Sat May 30",
  schoolColors: "navy and gold",
  look: "gel manicure with a chrome accent",
  price: "sets from $55",
  groupSize: "graduate + mom + sister",
  times: "Thu 4pm or Fri 2pm",
  perk: "a free accent nail in school colors",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of GRADUATION_MOMENTS) {
    const texts = buildGraduationTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|champagne|wine|alcohol/i.test(text),
        text,
      );
    }
    assert.ok(isGraduationMoment(moment.value));
  }
  assert.equal(isGraduationMoment("christmas"), false);
});

test("moments do different jobs: post, family reply, ceremony-week check", () => {
  const post = buildGraduationTexts({ ...FULL, moment: "grad-post" });
  for (const text of post) {
    assert.ok(/graduation|walking the stage|grad season/i.test(text), text);
    assert.ok(/school colors/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const reply = buildGraduationTexts({ ...FULL, moment: "family-reply" });
  for (const text of reply) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Thu 4pm or Fri 2pm"), text);
    assert.ok(text.includes("gel manicure with a chrome accent"), text);
    assert.ok(text.includes("sets from $55"), text);
  }
  const confirm = buildGraduationTexts({ ...FULL, moment: "ceremony-week" });
  for (const text of confirm) {
    assert.ok(/same number of chairs|dropped out|reply YES/i.test(text), text);
    assert.ok(text.includes("Thu 4pm or Fri 2pm"), text);
  }
});

test("blank fields never invent a date, school, price, time or scarcity", () => {
  for (const moment of GRADUATION_MOMENTS) {
    const texts = buildGraduationTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|(May|June)\s*\d|only \d|spots left|navy|chrome/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the graduation campaign", () => {
  assert.equal(
    activationNextHref("graduation"),
    "/app/campaigns?type=graduation_prebook",
  );
  assert.ok(freeToolSignupHref("graduation", "Luxe Nails").includes("from=graduation"));
});

test("seed shuffles deterministically", () => {
  const a = buildGraduationTexts({ ...FULL, moment: "family-reply", seed: 1 });
  const b = buildGraduationTexts({ ...FULL, moment: "family-reply", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildGraduationTexts({ ...FULL, moment: "family-reply", seed: 0 });
  assert.notDeepEqual(a, c);
});
