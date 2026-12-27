import assert from "node:assert/strict";
import { test } from "node:test";
import {
  WALKIN_MOMENTS,
  buildWalkInTexts,
  isWalkInMoment,
} from "../src/lib/walkInTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  waitTime: "about 30 minutes",
  holdFor: "10 minutes",
  openTimes: "tomorrow 10am or 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of WALKIN_MOMENTS) {
    const texts = buildWalkInTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|beer/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel fill"), text);
    }
    assert.ok(isWalkInMoment(moment.value));
  }
  assert.equal(isWalkInMoment("menu-post"), false);
});

test("moments do different jobs: counter quote, chair open, tomorrow book", () => {
  const counter = buildWalkInTexts({ ...FULL, moment: "counter" });
  for (const text of counter) {
    // Honest wait + exactly one promised text, said at the counter.
    assert.ok(text.includes("about 30 minutes"), text);
    assert.ok(/one text/i.test(text), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const open = buildWalkInTexts({ ...FULL, moment: "chair-open" });
  for (const text of open) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(/chair (just )?opened|chair is ready/i.test(text), text);
    assert.ok(text.includes("10 minutes"), text);
    assert.ok(text.includes("555-0100"), text);
  }
  const tomorrow = buildWalkInTexts({ ...FULL, moment: "tomorrow" });
  for (const text of tomorrow) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("tomorrow 10am or 2pm"), text);
    assert.ok(text.includes("555-0100"), text);
  }
});

test("blank fields never invent a wait, hold, slot or price", () => {
  for (const moment of WALKIN_MOMENTS) {
    const texts = buildWalkInTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(minutes|hours|am|pm)|only \d|spots left|gel fill/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
    }
  }
  // Blank wait still quotes honestly without a number.
  for (const text of buildWalkInTexts({ salon: "", moment: "counter" })) {
    assert.ok(/wait/i.test(text), text);
    assert.ok(/one text/i.test(text), text);
  }
});

test("activation carries the owner into the walk-in campaign", () => {
  assert.equal(activationNextHref("walk-in"), "/app/campaigns?type=walkin_wait");
  assert.ok(freeToolSignupHref("walk-in", "Luxe Nails").includes("from=walk-in"));
});

test("seed shuffles deterministically", () => {
  const a = buildWalkInTexts({ ...FULL, moment: "counter", seed: 1 });
  const b = buildWalkInTexts({ ...FULL, moment: "counter", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildWalkInTexts({ ...FULL, moment: "counter", seed: 0 });
  assert.notDeepEqual(a, c);
});
