import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TEAM_APPRECIATION_MOMENTS,
  buildTeamAppreciationTexts,
  isTeamAppreciationMoment,
} from "../src/lib/teamAppreciationTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Priya",
  occasionPlan: "a quarterly team thank-you",
  groupPlan: "your whole team side by side",
  servicePlan: "gel manicures and spa pedicures",
  perkPlan: "a free accent nail on us",
  timesPlan: "Tue 10am or Wed 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of TEAM_APPRECIATION_MOMENTS) {
    const texts = buildTeamAppreciationTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount|scrape|staff list/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isTeamAppreciationMoment("pitch-organizer"));
  assert.ok(!isTeamAppreciationMoment("bridal-party"));
  const host = buildTeamAppreciationTexts({ ...FULL, moment: "pitch-organizer" });
  for (const text of host) {
    assert.ok(/quarterly team thank-you/i.test(text), text);
  }
  const group = buildTeamAppreciationTexts({ ...FULL, moment: "group-booking" });
  for (const text of group) {
    assert.ok(/your whole team side by side/i.test(text), text);
    assert.ok(/Tue 10am or Wed 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const weekOf = buildTeamAppreciationTexts({ ...FULL, moment: "week-of-repeat" });
  for (const text of weekOf) {
    assert.ok(/Priya/.test(text), text);
    assert.ok(/team/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
  assert.ok(weekOf.some((text) => /quarter/i.test(text)), weekOf.join("\n"));
});

test("blank fields never invent an occasion, group, service, perk or slot", () => {
  for (const moment of TEAM_APPRECIATION_MOMENTS) {
    const texts = buildTeamAppreciationTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|quarterly team thank-you|whole team side by side|gel manicures|accent nail|Tue 10am|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildTeamAppreciationTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "pitch-organizer",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the team appreciation campaign", () => {
  assert.equal(
    activationNextHref("team-appreciation"),
    "/app/campaigns?type=team_appreciation",
  );
  assert.ok(
    freeToolSignupHref("team-appreciation", "Luxe Nails").includes("from=team-appreciation"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildTeamAppreciationTexts({ ...FULL, moment: "pitch-organizer", seed: 1 });
  const b = buildTeamAppreciationTexts({ ...FULL, moment: "pitch-organizer", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTeamAppreciationTexts({ ...FULL, moment: "pitch-organizer", seed: 0 });
  assert.notDeepEqual(a, c);
});
