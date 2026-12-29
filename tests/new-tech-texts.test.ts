import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NEW_TECH_MOMENTS,
  buildNewTechTexts,
  isNewTechMoment,
} from "../src/lib/newTechTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  techName: "Anna",
  specialtyPlan: "she does detailed hand-painted nail art",
  startPlan: "her book is open starting this week",
  perkPlan: "a free accent nail on us",
  service: "gel fill",
  times: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of NEW_TECH_MOMENTS) {
    const texts = buildNewTechTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(/Anna/.test(text), text);
      assert.ok(/hand-painted nail art/i.test(text), text);
      assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
      assert.ok(/reply 1 for Thu 2pm, or 2 for Sat 11am/i.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isNewTechMoment("meet-her"));
  assert.ok(!isNewTechMoment("hiring"));
  const meet = buildNewTechTexts({ ...FULL, moment: "meet-her" });
  for (const text of meet) {
    assert.ok(/joined|welcome|new face/i.test(text), text);
  }
  const specialty = buildNewTechTexts({ ...FULL, moment: "specialty" });
  for (const text of specialty) {
    assert.ok(/gel fill|first weeks|favorite regulars/i.test(text), text);
  }
  const openings = buildNewTechTexts({ ...FULL, moment: "openings" });
  for (const text of openings) {
    assert.ok(/openings|chairs open|room for you/i.test(text), text);
  }
});

test("blank fields never invent a person, specialty, date or price", () => {
  for (const moment of NEW_TECH_MOMENTS) {
    const texts = buildNewTechTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|gel fill|Anna|hand-painted|this week|accent nail|Monday/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
      assert.ok(text.includes("our new tech"), text);
    }
  }
});

test("specialty chips are used only when the owner picks them", () => {
  const withChips = buildNewTechTexts({
    salon: "Luxe Nails",
    specialtyPlan: "she is wonderful with chrome and cat-eye sets",
    moment: "meet-her",
  });
  for (const text of withChips) {
    assert.ok(/chrome and cat-eye/i.test(text), text);
  }
});

test("activation carries the owner into the tech-spotlight campaign", () => {
  assert.equal(
    activationNextHref("new-tech"),
    "/app/campaigns?type=tech_spotlight",
  );
  assert.ok(
    freeToolSignupHref("new-tech", "Luxe Nails").includes("from=new-tech"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildNewTechTexts({ ...FULL, moment: "meet-her", seed: 1 });
  const b = buildNewTechTexts({ ...FULL, moment: "meet-her", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildNewTechTexts({ ...FULL, moment: "meet-her", seed: 0 });
  assert.notDeepEqual(a, c);
});
