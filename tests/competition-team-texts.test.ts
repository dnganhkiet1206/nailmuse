import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COMPETITION_TEAM_MOMENTS,
  buildCompetitionTeamTexts,
  isCompetitionTeamMoment,
} from "../src/lib/competitionTeamTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Megan",
  occasionPlan: "the January regional",
  groupPlan: "the whole squad and their moms",
  servicePlan: "short gel manicures in team colors",
  perkPlan: "a free accent nail on us",
  timesPlan: "Thu 4pm or Fri 5pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of COMPETITION_TEAM_MOMENTS) {
    const texts = buildCompetitionTeamTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount|scrape|parent list|roster/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isCompetitionTeamMoment("pitch-team-mom"));
  assert.ok(!isCompetitionTeamMoment("bridal-party"));
  const host = buildCompetitionTeamTexts({ ...FULL, moment: "pitch-team-mom" });
  for (const text of host) {
    assert.ok(/January regional/i.test(text), text);
  }
  const group = buildCompetitionTeamTexts({ ...FULL, moment: "group-booking" });
  for (const text of group) {
    assert.ok(/whole squad and their moms/i.test(text), text);
    assert.ok(/Thu 4pm or Fri 5pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const weekOf = buildCompetitionTeamTexts({ ...FULL, moment: "comp-week-repeat" });
  for (const text of weekOf) {
    assert.ok(/Megan/.test(text), text);
    assert.ok(/team|squad/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
  assert.ok(weekOf.some((text) => /next competition|next comp/i.test(text)), weekOf.join("\n"));
});

test("blank fields never invent an occasion, group, service, perk or slot", () => {
  for (const moment of COMPETITION_TEAM_MOMENTS) {
    const texts = buildCompetitionTeamTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|January regional|whole squad|short gel manicures|accent nail|Thu 4pm|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildCompetitionTeamTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "pitch-team-mom",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the competition team campaign", () => {
  assert.equal(
    activationNextHref("competition-team"),
    "/app/campaigns?type=competition_team",
  );
  assert.ok(
    freeToolSignupHref("competition-team", "Luxe Nails").includes("from=competition-team"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildCompetitionTeamTexts({ ...FULL, moment: "pitch-team-mom", seed: 1 });
  const b = buildCompetitionTeamTexts({ ...FULL, moment: "pitch-team-mom", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildCompetitionTeamTexts({ ...FULL, moment: "pitch-team-mom", seed: 0 });
  assert.notDeepEqual(a, c);
});
