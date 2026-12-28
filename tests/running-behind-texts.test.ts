import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RUNNING_BEHIND_MOMENTS,
  buildRunningBehindTexts,
  isRunningBehindMoment,
} from "../src/lib/runningBehindTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  delay: "about 20 minutes",
  appointment: "today 3pm",
  newTime: "today 3:20pm",
  rebookTime: "Thu 2pm",
  perk: "a free paraffin dip on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of RUNNING_BEHIND_MOMENTS) {
    const texts = buildRunningBehindTexts({ ...FULL, moment: moment.value });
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
    assert.ok(isRunningBehindMoment(moment.value));
  }
  assert.equal(isRunningBehindMoment("menu-post"), false);
});

test("moments do different jobs: early warning, real choice, thank-you rebook", () => {
  const headsUp = buildRunningBehindTexts({ ...FULL, moment: "heads-up" });
  for (const text of headsUp) {
    assert.ok(text.includes("about 20 minutes"), text);
    assert.ok(text.includes("today 3:20pm"), text);
    assert.ok(/no wait/i.test(text), text);
  }
  const bigDelay = buildRunningBehindTexts({ ...FULL, moment: "big-delay" });
  for (const text of bigDelay) {
    assert.ok(/reply 1/i.test(text), text);
    assert.ok(text.includes("Thu 2pm"), text);
    assert.ok(/move/i.test(text), text);
  }
  const thankYou = buildRunningBehindTexts({ ...FULL, moment: "thank-you" });
  for (const text of thankYou) {
    assert.ok(/thank/i.test(text), text);
    assert.ok(/next/i.test(text), text);
    assert.ok(text.includes("a free paraffin dip on us"), text);
  }
});

test("blank fields never invent minutes, a time or a price", () => {
  for (const moment of RUNNING_BEHIND_MOMENTS) {
    const texts = buildRunningBehindTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|\d+\s*minutes|gel fill|paraffin/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("activation carries the owner into the running-behind campaign", () => {
  assert.equal(
    activationNextHref("running-behind"),
    "/app/campaigns?type=running_behind",
  );
  assert.ok(
    freeToolSignupHref("running-behind", "Luxe Nails").includes(
      "from=running-behind",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildRunningBehindTexts({ ...FULL, moment: "heads-up", seed: 1 });
  const b = buildRunningBehindTexts({ ...FULL, moment: "heads-up", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildRunningBehindTexts({ ...FULL, moment: "heads-up", seed: 0 });
  assert.notDeepEqual(a, c);
});
