import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NO_SHOW_MOMENTS,
  buildNoShowTexts,
  isNoShowMoment,
} from "../src/lib/noShowTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  appointment: "today 2pm",
  timeA: "Thu 2pm",
  timeB: "Fri 10am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no fees or banned offers", () => {
  for (const moment of NO_SHOW_MOMENTS) {
    const texts = buildNoShowTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|no-show fee|fee\b|charge|alcohol|wine|guilt|shame/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
    }
    assert.ok(isNoShowMoment(moment.value));
  }
  assert.equal(isNoShowMoment("menu-post"), false);
});

test("moments do different jobs: same-day two choices, one follow-up, kind boundary", () => {
  const sameDay = buildNoShowTexts({ ...FULL, moment: "same-day" });
  for (const text of sameDay) {
    assert.ok(/reply 1 or 2/i.test(text), text);
    assert.ok(text.includes("Thu 2pm"), text);
    assert.ok(text.includes("Fri 10am"), text);
    assert.ok(/okay|alright/i.test(text), text);
  }
  const followUp = buildNoShowTexts({ ...FULL, moment: "next-morning" });
  for (const text of followUp) {
    assert.ok(/reply 1 or 2|one reply/i.test(text), text);
    assert.ok(/no hard feelings|not keep messaging|door stays open/i.test(text), text);
  }
  const second = buildNoShowTexts({ ...FULL, moment: "second-time" });
  for (const text of second) {
    assert.ok(/day before/i.test(text), text);
    assert.ok(/confirm/i.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
});

test("blank fields never invent a time or price", () => {
  for (const moment of NO_SHOW_MOMENTS) {
    const texts = buildNoShowTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|gel fill/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("activation carries the owner into the no-show campaign", () => {
  assert.equal(activationNextHref("no-show"), "/app/campaigns?type=no_show");
  assert.ok(freeToolSignupHref("no-show", "Luxe Nails").includes("from=no-show"));
});

test("seed shuffles deterministically", () => {
  const a = buildNoShowTexts({ ...FULL, moment: "same-day", seed: 1 });
  const b = buildNoShowTexts({ ...FULL, moment: "same-day", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildNoShowTexts({ ...FULL, moment: "same-day", seed: 0 });
  assert.notDeepEqual(a, c);
});
