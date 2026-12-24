import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FIX_IT_MOMENTS,
  buildFixItTexts,
  isFixItMoment,
} from "../src/lib/fixItTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel manicure",
  fixWindow: "7 days",
  repairPrice: "$10 per nail",
  openTimes: "tomorrow 10am or Thu 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of FIX_IT_MOMENTS) {
    const texts = buildFixItTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|discount|% off|remove your review|change your review/i.test(text),
        text,
      );
    }
    assert.ok(isFixItMoment(moment.value));
  }
  assert.equal(isFixItMoment("refund"), false);
});

test("moments do different jobs: free fix, priced repair, published policy", () => {
  const fresh = buildFixItTexts({ ...FULL, moment: "just-told-us" });
  for (const text of fresh) {
    assert.ok(/free/i.test(text), text);
    assert.ok(/photo/i.test(text), text);
    assert.ok(text.includes("tomorrow 10am or Thu 2pm"), text);
    assert.ok(!text.includes("$10"), text);
  }
  const later = buildFixItTexts({ ...FULL, moment: "outside-window" });
  for (const text of later) {
    assert.ok(text.includes("$10 per nail"), text);
    assert.ok(!/fix it free|repair it free|on us/i.test(text), text);
  }
  const policy = buildFixItTexts({ ...FULL, moment: "policy-post" });
  for (const text of policy) {
    assert.ok(text.includes("7 days"), text);
    assert.ok(text.includes("$10 per nail"), text);
    assert.ok(!text.includes("Mia"), text);
  }
});

test("blank fields never invent a window, price, service or time", () => {
  for (const moment of FIX_IT_MOMENTS) {
    const texts = buildFixItTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d+\s*days?\b|\d\s*(am|pm)|gel manicure|only \d/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the recovery campaign", () => {
  assert.equal(activationNextHref("fix-it"), "/app/campaigns?type=service_recovery");
  assert.ok(freeToolSignupHref("fix-it", "Luxe Nails").includes("from=fix-it"));
});

test("seed shuffles deterministically", () => {
  const a = buildFixItTexts({ ...FULL, moment: "just-told-us", seed: 1 });
  const b = buildFixItTexts({ ...FULL, moment: "just-told-us", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildFixItTexts({ ...FULL, moment: "just-told-us", seed: 0 });
  assert.notDeepEqual(a, c);
});
