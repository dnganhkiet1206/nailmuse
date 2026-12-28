import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DOUBLE_BOOKED_MOMENTS,
  buildDoubleBookedTexts,
  isDoubleBookedMoment,
} from "../src/lib/doubleBookedTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  appointment: "today 3pm",
  altTech: "Anna",
  priorityTime: "Thu 2pm",
  perk: "a free paraffin dip on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of DOUBLE_BOOKED_MOMENTS) {
    const texts = buildDoubleBookedTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
    }
    assert.ok(isDoubleBookedMoment(moment.value));
  }
  assert.equal(isDoubleBookedMoment("menu-post"), false);
});

test("moments do different jobs: two choices early, honest fix at door, make-it-right", () => {
  const early = buildDoubleBookedTexts({ ...FULL, moment: "caught-early" });
  for (const text of early) {
    assert.ok(/double-booked/i.test(text), text);
    assert.ok(/reply 1/i.test(text), text);
    assert.ok(text.includes("Anna"), text);
    assert.ok(text.includes("Thu 2pm"), text);
  }
  const door = buildDoubleBookedTexts({ ...FULL, moment: "at-the-door" });
  for (const text of door) {
    assert.ok(/double-booked/i.test(text), text);
    assert.ok(/reply 1/i.test(text), text);
    assert.ok(/sorry|mistake/i.test(text), text);
  }
  const after = buildDoubleBookedTexts({ ...FULL, moment: "make-it-right" });
  for (const text of after) {
    assert.ok(/thank/i.test(text), text);
    assert.ok(/next/i.test(text), text);
    assert.ok(text.includes("a free paraffin dip on us"), text);
  }
});

test("blank fields never invent a name, a time or a price", () => {
  for (const moment of DOUBLE_BOOKED_MOMENTS) {
    const texts = buildDoubleBookedTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|\d+\s*minutes|gel fill|paraffin|Anna/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("activation carries the owner into the double-booked campaign", () => {
  assert.equal(
    activationNextHref("double-booked"),
    "/app/campaigns?type=double_booked",
  );
  assert.ok(
    freeToolSignupHref("double-booked", "Luxe Nails").includes(
      "from=double-booked",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildDoubleBookedTexts({ ...FULL, moment: "caught-early", seed: 1 });
  const b = buildDoubleBookedTexts({ ...FULL, moment: "caught-early", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildDoubleBookedTexts({ ...FULL, moment: "caught-early", seed: 0 });
  assert.notDeepEqual(a, c);
});
