import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AFTERCARE_MOMENTS,
  buildAftercareTexts,
  isAftercareMoment,
} from "../src/lib/aftercareTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "Gel-X set",
  fixWindow: "7 days",
  returnIn: "in about 3 weeks",
  oil: "cuticle oil pen",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of AFTERCARE_MOMENTS) {
    const texts = buildAftercareTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|beer/i.test(text),
        text,
      );
      // Owner facts, always: service, window, return, oil, contact.
      assert.ok(text.includes("Gel-X set"), text);
      assert.ok(text.includes("7 days"), text);
      assert.ok(text.includes("in about 3 weeks"), text);
      assert.ok(text.includes("cuticle oil pen"), text);
      assert.ok(text.includes("555-0100"), text);
      // The five aftercare lines: oil, gloves, no peel, photo, return.
      assert.ok(/oil/i.test(text), text);
      assert.ok(/gloves/i.test(text), text);
      assert.ok(/peel/i.test(text), text);
      assert.ok(/photo/i.test(text), text);
    }
    assert.ok(isAftercareMoment(moment.value));
  }
  assert.equal(isAftercareMoment("menu-post"), false);
});

test("moments do different jobs: today text, card, check-in", () => {
  const today = buildAftercareTexts({ ...FULL, moment: "text-today" });
  for (const text of today) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Luxe Nails"), text);
  }
  const card = buildAftercareTexts({ ...FULL, moment: "card" });
  for (const text of card) {
    assert.ok(!text.includes("Mia"), text);
    // Card carries the doctor line; a card is read without the owner there.
    assert.ok(/see a doctor/i.test(text), text);
  }
  const checkIn = buildAftercareTexts({ ...FULL, moment: "check-in" });
  for (const text of checkIn) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(/how|holding up|feeling|snag/i.test(text), text);
  }
});

test("blank fields never invent a window, date, price or guarantee", () => {
  for (const moment of AFTERCARE_MOMENTS) {
    const texts = buildAftercareTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(days|weeks)|only \d|spots left|guarantee|Gel-X/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
      // Generic care advice still present without owner facts.
      assert.ok(/cuticle oil/i.test(text), text);
      assert.ok(/photo/i.test(text), text);
    }
  }
});

test("activation carries the owner into the aftercare campaign", () => {
  assert.equal(activationNextHref("aftercare"), "/app/campaigns?type=aftercare");
  assert.ok(freeToolSignupHref("aftercare", "Luxe Nails").includes("from=aftercare"));
});

test("seed shuffles deterministically", () => {
  const a = buildAftercareTexts({ ...FULL, moment: "text-today", seed: 1 });
  const b = buildAftercareTexts({ ...FULL, moment: "text-today", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildAftercareTexts({ ...FULL, moment: "text-today", seed: 0 });
  assert.notDeepEqual(a, c);
});
