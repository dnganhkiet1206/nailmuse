import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TET_VALENTINE_MOMENTS,
  buildTetValentineTexts,
  isTetValentineMoment,
} from "../src/lib/tetValentineTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  design: "red cat eye with gold hoa mai",
  tetTimes: "Wed 10am or Thu 2pm",
  valentineTimes: "Fri 4pm or Sat 11am",
  perk: "a gold accent nail on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of TET_VALENTINE_MOMENTS) {
    const texts = buildTetValentineTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|discount|% off/i.test(text),
        text,
      );
    }
    assert.ok(isTetValentineMoment(moment.value));
  }
  assert.equal(isTetValentineMoment("christmas"), false);
});

test("moments do different jobs: Tet first pick, both visits, refresh", () => {
  const tet = buildTetValentineTexts({ ...FULL, moment: "tet-first-pick" });
  for (const text of tet) {
    assert.ok(text.includes("Wed 10am or Thu 2pm"), text);
    assert.ok(text.includes("red cat eye with gold hoa mai"), text);
    assert.ok(!text.includes("Fri 4pm"), text);
  }
  const both = buildTetValentineTexts({ ...FULL, moment: "two-visit-plan" });
  for (const text of both) {
    assert.ok(text.includes("Wed 10am or Thu 2pm"), text);
    assert.ok(text.includes("Fri 4pm or Sat 11am"), text);
    assert.ok(/refresh/i.test(text), text);
  }
  const refresh = buildTetValentineTexts({ ...FULL, moment: "valentine-refresh" });
  for (const text of refresh) {
    assert.ok(text.includes("Fri 4pm or Sat 11am"), text);
    assert.ok(!text.includes("Wed 10am"), text);
  }
});

test("blank fields never invent a design, date, time or price", () => {
  for (const moment of TET_VALENTINE_MOMENTS) {
    const texts = buildTetValentineTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|Feb(ruary)?\s*\d|hoa mai|only \d/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the double-peak campaign", () => {
  assert.equal(activationNextHref("tet-valentine"), "/app/campaigns?type=tet_valentine");
  assert.ok(freeToolSignupHref("tet-valentine", "Luxe Nails").includes("from=tet-valentine"));
});

test("seed shuffles deterministically", () => {
  const a = buildTetValentineTexts({ ...FULL, moment: "two-visit-plan", seed: 1 });
  const b = buildTetValentineTexts({ ...FULL, moment: "two-visit-plan", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTetValentineTexts({ ...FULL, moment: "two-visit-plan", seed: 0 });
  assert.notDeepEqual(a, c);
});
