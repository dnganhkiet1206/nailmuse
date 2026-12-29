import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NEW_NEIGHBOR_MOMENTS,
  buildNewNeighborTexts,
  isNewNeighborMoment,
} from "../src/lib/newNeighborTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  partnerPlan: "your leasing office",
  servicePlan: "gel manicure",
  perkPlan: "a free accent nail on us",
  findUsPlan: "easy parking right out front",
  timesPlan: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of NEW_NEIGHBOR_MOMENTS) {
    const texts = buildNewNeighborTexts({ ...FULL, moment: moment.value });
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
  assert.ok(isNewNeighborMoment("partner-pitch"));
  assert.ok(!isNewNeighborMoment("grand-opening"));
  const pitch = buildNewNeighborTexts({ ...FULL, moment: "partner-pitch" });
  for (const text of pitch) {
    assert.ok(/leasing office/.test(text), text);
    assert.ok(/welcome card/i.test(text), text);
  }
  const card = buildNewNeighborTexts({ ...FULL, moment: "welcome-card" });
  for (const text of card) {
    assert.ok(/new to the neighborhood|just moved|new neighbor/i.test(text), text);
    assert.ok(/Thu 2pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const follow = buildNewNeighborTexts({ ...FULL, moment: "settling-in" });
  for (const text of follow) {
    assert.ok(/Mia/.test(text), text);
    assert.ok(!/where have you been|guilt/i.test(text), text);
  }
});

test("blank fields never invent a partner, service, perk, directions or slot", () => {
  for (const moment of NEW_NEIGHBOR_MOMENTS) {
    const texts = buildNewNeighborTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|leasing office|gel manicure|accent nail|parking|Thu 2pm|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildNewNeighborTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "welcome-card",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the new-neighbor campaign", () => {
  assert.equal(
    activationNextHref("new-neighbor"),
    "/app/campaigns?type=new_neighbor_welcome",
  );
  assert.ok(
    freeToolSignupHref("new-neighbor", "Luxe Nails").includes("from=new-neighbor"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildNewNeighborTexts({ ...FULL, moment: "welcome-card", seed: 1 });
  const b = buildNewNeighborTexts({ ...FULL, moment: "welcome-card", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildNewNeighborTexts({ ...FULL, moment: "welcome-card", seed: 0 });
  assert.notDeepEqual(a, c);
});
