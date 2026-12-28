import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FULLY_BOOKED_MOMENTS,
  buildFullyBookedTexts,
  isFullyBookedMoment,
} from "../src/lib/fullyBookedTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  fullPeriod: "this weekend",
  times: "Tue 10am or Thu 2pm",
  hold: "until tonight",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of FULLY_BOOKED_MOMENTS) {
    const texts = buildFullyBookedTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(/fully booked|cannot fit/i.test(text), text);
    }
    assert.ok(isFullyBookedMoment(moment.value));
  }
  assert.equal(isFullyBookedMoment("menu-post"), false);
});

test("moments do different jobs: two openings, book now move up, cancellation list", () => {
  const today = buildFullyBookedTexts({ ...FULL, moment: "full-today" });
  for (const text of today) {
    assert.ok(/reply 1 for Tue 10am/i.test(text), text);
    assert.ok(/thank/i.test(text), text);
  }
  const out = buildFullyBookedTexts({ ...FULL, moment: "booked-out" });
  for (const text of out) {
    assert.ok(/reply 1 for Tue 10am/i.test(text), text);
    assert.ok(/move up|first/i.test(text), text);
    assert.ok(/until tonight/i.test(text), text);
  }
  const list = buildFullyBookedTexts({ ...FULL, moment: "waitlist" });
  for (const text of list) {
    assert.ok(/cancellation list/i.test(text), text);
    assert.ok(/first/i.test(text), text);
  }
});

test("blank fields never invent a time, a hold or a price", () => {
  for (const moment of FULLY_BOOKED_MOMENTS) {
    const texts = buildFullyBookedTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|gel fill|until tonight|this weekend/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("activation carries the owner into the fully-booked campaign", () => {
  assert.equal(
    activationNextHref("fully-booked"),
    "/app/campaigns?type=fully_booked",
  );
  assert.ok(
    freeToolSignupHref("fully-booked", "Luxe Nails").includes(
      "from=fully-booked",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildFullyBookedTexts({ ...FULL, moment: "full-today", seed: 1 });
  const b = buildFullyBookedTexts({ ...FULL, moment: "full-today", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildFullyBookedTexts({ ...FULL, moment: "full-today", seed: 0 });
  assert.notDeepEqual(a, c);
});
