import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TECH_DEPARTURE_MOMENTS,
  buildTechDepartureTexts,
  isTechDepartureMoment,
} from "../src/lib/techDepartureTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  techName: "Linh",
  newTechName: "Mai",
  service: "gel fill",
  notesPlan: "we have your usual color and shape saved here",
  fitPlan: "she does the same clean, natural style you love",
  times: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of TECH_DEPARTURE_MOMENTS) {
    const texts = buildTechDepartureTexts({ ...FULL, moment: moment.value });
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
      assert.ok(text.includes("Mai"), text);
    }
    assert.ok(isTechDepartureMoment(moment.value));
  }
  assert.equal(isTechDepartureMoment("menu-post"), false);
});

test("moments do different jobs: keep chair, meet new tech, door open", () => {
  const booked = buildTechDepartureTexts({ ...FULL, moment: "booked-soon" });
  for (const text of booked) {
    assert.ok(/moved on|no longer with us/i.test(text), text);
    assert.ok(/reply 1 to keep Thu 2pm/i.test(text), text);
    assert.ok(/usual color and shape saved/i.test(text), text);
  }
  const regulars = buildTechDepartureTexts({ ...FULL, moment: "regulars" });
  for (const text of regulars) {
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/wish her well|moved on|no longer with us/i.test(text), text);
    assert.ok(/clean, natural style/i.test(text), text);
  }
  const quiet = buildTechDepartureTexts({ ...FULL, moment: "went-quiet" });
  for (const text of quiet) {
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/door stays open|no guilt|pick back up/i.test(text), text);
  }
});

test("blank fields never invent a name, notes, fit, time or destination", () => {
  for (const moment of TECH_DEPARTURE_MOMENTS) {
    const texts = buildTechDepartureTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|gel fill|Linh|Mai|saved here|on file|clean, natural|moved to|new salon|fired|quit because/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
      assert.ok(/your tech/i.test(text), text);
    }
  }
});

test("notes and fit chips are used only when the owner picks them", () => {
  const withNotes = buildTechDepartureTexts({
    salon: "Luxe Nails",
    notesPlan: "your notes and last color are on file, so you never start over",
    moment: "regulars",
  });
  for (const text of withNotes) {
    assert.ok(/never start over/i.test(text), text);
  }
});

test("activation carries the owner into the tech-departure campaign", () => {
  assert.equal(
    activationNextHref("tech-departure"),
    "/app/campaigns?type=tech_departure",
  );
  assert.ok(
    freeToolSignupHref("tech-departure", "Luxe Nails").includes(
      "from=tech-departure",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildTechDepartureTexts({ ...FULL, moment: "regulars", seed: 1 });
  const b = buildTechDepartureTexts({ ...FULL, moment: "regulars", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildTechDepartureTexts({ ...FULL, moment: "regulars", seed: 0 });
  assert.notDeepEqual(a, c);
});
