import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ANNIVERSARY_MOMENTS,
  buildAnniversaryTexts,
  isAnniversaryMoment,
} from "../src/lib/anniversaryTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  yearsPlan: "three years",
  windowPlan: "We are celebrating all week",
  servicePlan: "Gel-X set",
  perkPlan: "a free accent nail on us",
  times: "Tue 10am or Thu 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of ANNIVERSARY_MOMENTS) {
    const texts = buildAnniversaryTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount/i.test(text),
        text,
      );
      assert.ok(/thank|grateful|reason we are still here|part of/i.test(text), text);
      assert.ok(/reply 1 for Tue 10am, or 2 for Thu 2pm/i.test(text), text);
      assert.ok(/three years/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isAnniversaryMoment("regulars-first"));
  assert.ok(!isAnniversaryMoment("birthday"));
  const regulars = buildAnniversaryTexts({ ...FULL, moment: "regulars-first" });
  for (const text of regulars) {
    assert.ok(/regulars hear first|regulars to know before|before this goes public|first anniversary chairs/i.test(text), text);
  }
  const quiet = buildAnniversaryTexts({ ...FULL, moment: "quiet-clients" });
  for (const text of quiet) {
    assert.ok(/been a while|missed you|no pressure|thinking of you/i.test(text), text);
    assert.ok(!/guilt|where have you been/i.test(text), text);
  }
  const last = buildAnniversaryTexts({ ...FULL, moment: "last-chairs" });
  for (const text of last) {
    assert.ok(/friend|side by side|last anniversary chairs|few anniversary chairs/i.test(text), text);
  }
});

test("blank fields never invent years, dates, a service, perk or time", () => {
  for (const moment of ANNIVERSARY_MOMENTS) {
    const texts = buildAnniversaryTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|three years|all week|Gel-X|accent nail|first year|ten years/i.test(text),
        text,
      );
      assert.ok(/reply with a day/i.test(text), text);
      assert.ok(/anniversary/i.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildAnniversaryTexts({
    salon: "Luxe Nails",
    perkPlan: "a free accent nail on us",
    moment: "regulars-first",
  });
  for (const text of withChips) {
    assert.ok(/accent nail/.test(text), text);
  }
});

test("activation carries the owner into the anniversary campaign", () => {
  assert.equal(
    activationNextHref("anniversary"),
    "/app/campaigns?type=salon_anniversary",
  );
  assert.ok(
    freeToolSignupHref("anniversary", "Luxe Nails").includes("from=anniversary"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildAnniversaryTexts({ ...FULL, moment: "regulars-first", seed: 1 });
  const b = buildAnniversaryTexts({ ...FULL, moment: "regulars-first", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildAnniversaryTexts({ ...FULL, moment: "regulars-first", seed: 0 });
  assert.notDeepEqual(a, c);
});
