import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TECH_VACATION_MOMENTS,
  buildTechVacationTexts,
  isTechVacationMoment,
} from "../src/lib/techVacationTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  techName: "Linh",
  coverName: "Mai",
  service: "gel fill",
  awayLength: "for about a month",
  times: "Thu 2pm or Tue 10am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of TECH_VACATION_MOMENTS) {
    const texts = buildTechVacationTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Linh"), text);
    }
    assert.ok(isTechVacationMoment(moment.value));
  }
  assert.equal(isTechVacationMoment("menu-post"), false);
});

test("moments do different jobs: two choices, last chairs, she's back", () => {
  const heads = buildTechVacationTexts({ ...FULL, moment: "heads-up" });
  for (const text of heads) {
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/for about a month/i.test(text), text);
    assert.ok(/Mai/.test(text), text);
    assert.ok(/first week back/i.test(text), text);
  }
  const last = buildTechVacationTexts({ ...FULL, moment: "last-openings" });
  for (const text of last) {
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/last|before/i.test(text), text);
  }
  const back = buildTechVacationTexts({ ...FULL, moment: "shes-back" });
  for (const text of back) {
    assert.ok(/is back/i.test(text), text);
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/first pick|regulars/i.test(text), text);
  }
});

test("blank fields never invent a length, a time, a name or a cover", () => {
  for (const moment of TECH_VACATION_MOMENTS) {
    const texts = buildTechVacationTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|gel fill|about a month|Linh|Mai|teammate she trusts/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("cover plan chip is used only when the owner picks it", () => {
  const withPlan = buildTechVacationTexts({
    salon: "Luxe Nails",
    coverPlan: "while she is away, our team will look after you",
    moment: "heads-up",
  });
  for (const text of withPlan) {
    assert.ok(/our team will look after you/i.test(text), text);
  }
});

test("activation carries the owner into the tech-vacation campaign", () => {
  assert.equal(
    activationNextHref("tech-vacation"),
    "/app/campaigns?type=tech_vacation",
  );
  assert.ok(
    freeToolSignupHref("tech-vacation", "Luxe Nails").includes(
      "from=tech-vacation",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildTechVacationTexts({ ...FULL, moment: "heads-up", seed: 1 });
  const b = buildTechVacationTexts({ ...FULL, moment: "heads-up", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTechVacationTexts({ ...FULL, moment: "heads-up", seed: 0 });
  assert.notDeepEqual(a, c);
});
