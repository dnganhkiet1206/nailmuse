import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TECH_CALLOUT_MOMENTS,
  buildTechCallOutTexts,
  isTechCallOutMoment,
} from "../src/lib/techCallOutTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  usualTech: "Jess",
  coverTech: "Maya",
  service: "gel fill",
  appointment: "today 2pm",
  timeA: "today 3pm",
  timeB: "Thu 2pm",
  perk: "a free paraffin dip on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers or reasons", () => {
  for (const moment of TECH_CALLOUT_MOMENTS) {
    const texts = buildTechCallOutTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|\bsick\b|\bill\b|\bflu\b|hospital|emergency|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Jess"), text);
      assert.ok(text.includes("Maya"), text);
      assert.ok(text.includes("gel fill"), text);
    }
    assert.ok(isTechCallOutMoment(moment.value));
  }
  assert.equal(isTechCallOutMoment("menu-post"), false);
});

test("moments do different jobs: two choices, same-time cover, one follow-up", () => {
  const today = buildTechCallOutTexts({ ...FULL, moment: "today-choice" });
  for (const text of today) {
    assert.ok(text.includes("today 2pm"), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
    assert.ok(text.includes("3pm"), text);
    assert.ok(text.includes("Thu 2pm"), text);
  }
  const cover = buildTechCallOutTexts({ ...FULL, moment: "same-time-cover" });
  for (const text of cover) {
    assert.ok(/same time/i.test(text), text);
    assert.ok(/COVER/.test(text) && /WAIT/.test(text), text);
  }
  const follow = buildTechCallOutTexts({ ...FULL, moment: "no-reply" });
  for (const text of follow) {
    assert.ok(/first pick|following up once|making sure/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
  }
});

test("blank fields never invent a time, tech, reason or price", () => {
  for (const moment of TECH_CALLOUT_MOMENTS) {
    const texts = buildTechCallOutTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|Jess|Maya|gel fill|sick/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
      assert.ok(/your tech/i.test(text), text);
    }
  }
});

test("activation carries the owner into the tech call-out campaign", () => {
  assert.equal(activationNextHref("tech-callout"), "/app/campaigns?type=tech_callout");
  assert.ok(freeToolSignupHref("tech-callout", "Luxe Nails").includes("from=tech-callout"));
});

test("seed shuffles deterministically", () => {
  const a = buildTechCallOutTexts({ ...FULL, moment: "today-choice", seed: 1 });
  const b = buildTechCallOutTexts({ ...FULL, moment: "today-choice", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTechCallOutTexts({ ...FULL, moment: "today-choice", seed: 0 });
  assert.notDeepEqual(a, c);
});
