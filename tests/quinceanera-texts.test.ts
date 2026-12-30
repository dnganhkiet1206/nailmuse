import assert from "node:assert/strict";
import { test } from "node:test";
import {
  QUINCEANERA_MOMENTS,
  buildQuinceaneraTexts,
  isQuinceaneraMoment,
} from "../src/lib/quinceaneraTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Rosa",
  lookPlan: "dress-matched blush with rhinestones",
  courtPlan: "her damas and mom",
  servicePlan: "gel manicure",
  perkPlan: "a free accent nail on us",
  timesPlan: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of QUINCEANERA_MOMENTS) {
    const texts = buildQuinceaneraTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isQuinceaneraMoment("planning-invite"));
  assert.ok(!isQuinceaneraMoment("bridal-party"));
  const planning = buildQuinceaneraTexts({ ...FULL, moment: "planning-invite" });
  for (const text of planning) {
    assert.ok(/quinceañera/i.test(text), text);
    assert.ok(/dress/i.test(text), text);
  }
  const court = buildQuinceaneraTexts({ ...FULL, moment: "court-booking" });
  for (const text of court) {
    assert.ok(/damas and mom/i.test(text), text);
    assert.ok(/Thu 2pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const weekOf = buildQuinceaneraTexts({ ...FULL, moment: "week-of" });
  for (const text of weekOf) {
    assert.ok(/Rosa/.test(text), text);
    assert.ok(/big day|celebration/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
});

test("blank fields never invent a look, court, service, perk or slot", () => {
  for (const moment of QUINCEANERA_MOMENTS) {
    const texts = buildQuinceaneraTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|rhinestones|damas and mom|gel manicure|accent nail|Thu 2pm|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildQuinceaneraTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "planning-invite",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the quinceanera campaign", () => {
  assert.equal(
    activationNextHref("quinceanera"),
    "/app/campaigns?type=quinceanera",
  );
  assert.ok(
    freeToolSignupHref("quinceanera", "Luxe Nails").includes("from=quinceanera"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildQuinceaneraTexts({ ...FULL, moment: "planning-invite", seed: 1 });
  const b = buildQuinceaneraTexts({ ...FULL, moment: "planning-invite", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildQuinceaneraTexts({ ...FULL, moment: "planning-invite", seed: 0 });
  assert.notDeepEqual(a, c);
});
