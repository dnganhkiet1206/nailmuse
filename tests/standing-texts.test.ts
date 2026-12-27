import assert from "node:assert/strict";
import { test } from "node:test";
import {
  STANDING_MOMENTS,
  buildStandingTexts,
  isStandingMoment,
} from "../src/lib/standingTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  cadence: "every 3 weeks",
  slot: "Sat 11am",
  perk: "a free accent nail on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of STANDING_MOMENTS) {
    const texts = buildStandingTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|alcohol|wine|champagne|beer/i.test(text),
        text,
      );
      // Easy exit is always sold: reminder + one-reply move/skip.
      assert.ok(/remind/i.test(text), text);
      assert.ok(/one reply|single reply/i.test(text), text);
    }
    assert.ok(isStandingMoment(moment.value));
  }
  assert.equal(isStandingMoment("fathers-day"), false);
});

test("moments do different jobs: offer, confirm, post", () => {
  const offer = buildStandingTexts({ ...FULL, moment: "offer-regular" });
  for (const text of offer) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Sat 11am"), text);
    assert.ok(text.includes("every 3 weeks"), text);
    assert.ok(text.includes("gel fill"), text);
  }
  const confirm = buildStandingTexts({ ...FULL, moment: "confirm-series" });
  for (const text of confirm) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(/set|locked|all set/i.test(text), text);
    assert.ok(/paid at the salon/i.test(text), text);
  }
  const post = buildStandingTexts({ ...FULL, moment: "standing-post" });
  for (const text of post) {
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
});

test("blank fields never invent a slot, cadence, price or scarcity", () => {
  for (const moment of STANDING_MOMENTS) {
    const texts = buildStandingTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|every \d+ weeks|only \d|spots left|free accent/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the standing campaign", () => {
  assert.equal(
    activationNextHref("standing-appointment"),
    "/app/campaigns?type=standing_appointment",
  );
  assert.ok(
    freeToolSignupHref("standing-appointment", "Luxe Nails").includes(
      "from=standing-appointment",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildStandingTexts({ ...FULL, moment: "offer-regular", seed: 1 });
  const b = buildStandingTexts({ ...FULL, moment: "offer-regular", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildStandingTexts({ ...FULL, moment: "offer-regular", seed: 0 });
  assert.notDeepEqual(a, c);
});
