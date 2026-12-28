import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SALON_MOVE_MOMENTS,
  buildSalonMoveTexts,
  isSalonMoveMoment,
} from "../src/lib/salonMoveTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  newAddress: "1200 Main St, Suite 4",
  movePlan: "we open at the new place in about two weeks",
  distancePlan: "it is in the same plaza, just a few doors down",
  parkingPlan: "there is easy parking right out front",
  service: "gel fill",
  times: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of SALON_MOVE_MOMENTS) {
    const texts = buildSalonMoveTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("1200 Main St"), text);
    }
    assert.ok(isSalonMoveMoment(moment.value));
  }
  assert.equal(isSalonMoveMoment("menu-post"), false);
});

test("moments do different jobs: heads-up, last days, new home", () => {
  const headsUp = buildSalonMoveTexts({ ...FULL, moment: "heads-up" });
  for (const text of headsUp) {
    assert.ok(/moving|new home/i.test(text), text);
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/about two weeks/i.test(text), text);
    assert.ok(/easy parking/i.test(text), text);
  }
  const lastDays = buildSalonMoveTexts({ ...FULL, moment: "last-days" });
  for (const text of lastDays) {
    assert.ok(/last days|goodbye to this address|old shop/i.test(text), text);
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
  }
  const newHome = buildSalonMoveTexts({ ...FULL, moment: "new-home" });
  for (const text of newHome) {
    assert.ok(/new home|move is done|welcome to our new home/i.test(text), text);
    assert.ok(/first pick/i.test(text), text);
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
  }
});

test("blank fields never invent an address, date, distance, parking or time", () => {
  for (const moment of SALON_MOVE_MOMENTS) {
    const texts = buildSalonMoveTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|gel fill|Main St|Suite|weeks|minutes away|same plaza|parking|landlord|rent/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("move chips are used only when the owner picks them", () => {
  const withChips = buildSalonMoveTexts({
    salon: "Luxe Nails",
    distancePlan: "it is on the same street, about five minutes away",
    moment: "heads-up",
  });
  for (const text of withChips) {
    assert.ok(/five minutes away/i.test(text), text);
  }
});

test("activation carries the owner into the salon-move campaign", () => {
  assert.equal(
    activationNextHref("salon-move"),
    "/app/campaigns?type=salon_move",
  );
  assert.ok(
    freeToolSignupHref("salon-move", "Luxe Nails").includes("from=salon-move"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildSalonMoveTexts({ ...FULL, moment: "heads-up", seed: 1 });
  const b = buildSalonMoveTexts({ ...FULL, moment: "heads-up", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildSalonMoveTexts({ ...FULL, moment: "heads-up", seed: 0 });
  assert.notDeepEqual(a, c);
});
