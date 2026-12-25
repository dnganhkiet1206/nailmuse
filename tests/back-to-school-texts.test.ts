import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BACK_TO_SCHOOL_MOMENTS,
  buildBackToSchoolTexts,
  isBackToSchoolMoment,
} from "../src/lib/backToSchoolTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "short gel set with simple nail art",
  price: "gel sets from $40",
  schoolTiming: "before the first day on Aug 18",
  times: "Tue 4:30pm or Thu 5pm",
  perk: "a free simple nail-art accent",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of BACK_TO_SCHOOL_MOMENTS) {
    const texts = buildBackToSchoolTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|student id|alcohol|wine/i.test(text),
        text,
      );
    }
    assert.ok(isBackToSchoolMoment(moment.value));
  }
  assert.equal(isBackToSchoolMoment("christmas"), false);
});

test("moments do different jobs: post, weekday text, routine pair", () => {
  const post = buildBackToSchoolTexts({ ...FULL, moment: "routine-post" });
  for (const text of post) {
    assert.ok(/school|routine/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const weekday = buildBackToSchoolTexts({ ...FULL, moment: "weekday-text" });
  for (const text of weekday) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Tue 4:30pm or Thu 5pm"), text);
    assert.ok(text.includes("short gel set with simple nail art"), text);
    assert.ok(text.includes("gel sets from $40"), text);
  }
  const pair = buildBackToSchoolTexts({ ...FULL, moment: "routine-pair" });
  for (const text of pair) {
    assert.ok(/September|routine/i.test(text), text);
    assert.ok(text.includes("Tue 4:30pm or Thu 5pm"), text);
  }
});

test("blank fields never invent a price, date, time or scarcity", () => {
  for (const moment of BACK_TO_SCHOOL_MOMENTS) {
    const texts = buildBackToSchoolTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Aug 18|only \d|spots left|nail-art accent/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the back-to-school campaign", () => {
  assert.equal(
    activationNextHref("back-to-school"),
    "/app/campaigns?type=back_to_school",
  );
  assert.ok(freeToolSignupHref("back-to-school", "Luxe Nails").includes("from=back-to-school"));
});

test("seed shuffles deterministically", () => {
  const a = buildBackToSchoolTexts({ ...FULL, moment: "weekday-text", seed: 1 });
  const b = buildBackToSchoolTexts({ ...FULL, moment: "weekday-text", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildBackToSchoolTexts({ ...FULL, moment: "weekday-text", seed: 0 });
  assert.notDeepEqual(a, c);
});
