import assert from "node:assert/strict";
import { test } from "node:test";
import {
  LATE_ARRIVAL_MOMENTS,
  buildLateArrivalTexts,
  isLateArrivalMoment,
} from "../src/lib/lateArrivalTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  grace: "10 minutes",
  appointment: "today 2pm",
  simpler: "a clean one-color set",
  newTime: "Thu 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no fees or banned offers", () => {
  for (const moment of LATE_ARRIVAL_MOMENTS) {
    const texts = buildLateArrivalTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|late fee|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
    }
    assert.ok(isLateArrivalMoment(moment.value));
  }
  assert.equal(isLateArrivalMoment("menu-post"), false);
});

test("moments do different jobs: policy before, two choices during, warm plan at chair", () => {
  const policy = buildLateArrivalTexts({ ...FULL, moment: "policy-line" });
  for (const text of policy) {
    assert.ok(text.includes("10 minutes"), text);
    assert.ok(/text us|quick text|reply/i.test(text), text);
  }
  const late = buildLateArrivalTexts({ ...FULL, moment: "running-late" });
  for (const text of late) {
    assert.ok(/reply 1 or 2/i.test(text), text);
    assert.ok(text.includes("a clean one-color set"), text);
    assert.ok(text.includes("Thu 2pm"), text);
    assert.ok(/drive safe/i.test(text), text);
  }
  const chair = buildLateArrivalTexts({ ...FULL, moment: "chair-plan" });
  for (const text of chair) {
    assert.ok(text.includes("a clean one-color set"), text);
    assert.ok(/glad|welcome|happy you're here/i.test(text), text);
  }
});

test("blank fields never invent a grace number, time or price", () => {
  for (const moment of LATE_ARRIVAL_MOMENTS) {
    const texts = buildLateArrivalTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm|minutes)|gel fill/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("activation carries the owner into the late-arrival campaign", () => {
  assert.equal(activationNextHref("late-arrival"), "/app/campaigns?type=late_arrival");
  assert.ok(freeToolSignupHref("late-arrival", "Luxe Nails").includes("from=late-arrival"));
});

test("seed shuffles deterministically", () => {
  const a = buildLateArrivalTexts({ ...FULL, moment: "running-late", seed: 1 });
  const b = buildLateArrivalTexts({ ...FULL, moment: "running-late", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildLateArrivalTexts({ ...FULL, moment: "running-late", seed: 0 });
  assert.notDeepEqual(a, c);
});
