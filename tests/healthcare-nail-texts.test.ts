import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HEALTHCARE_MOMENTS,
  buildHealthcareTexts,
  isHealthcareMoment,
} from "../src/lib/healthcareNailTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Megan",
  occasionPlan: "your days off this week",
  lookPlan: "sheer pink, short and tidy",
  servicePlan: "a natural-nail manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(HEALTHCARE_MOMENTS.length, 3);
  for (const m of HEALTHCARE_MOMENTS) assert.ok(isHealthcareMoment(m.value));
  assert.ok(!isHealthcareMoment("interview-week"));
});

test("every moment yields three policy-first, full-price texts", () => {
  for (const moment of HEALTHCARE_MOMENTS) {
    const texts = buildHealthcareTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/policy|unit|gloves|shift|weekday|midweek|days off|PTO|back-to-work|reset/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount|compliant with your|guaranteed/i.test(text),
        text,
      );
      assert.ok(!/extensions|acrylic|Gel-X/i.test(text), text);
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildHealthcareTexts({ ...FULL, moment: "shift-rhythm" });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const pto = buildHealthcareTexts({
    ...FULL,
    occasionPlan: "your next stretch of shifts",
    moment: "pto-reset",
  });
  assert.ok(pto.some((text) => /Megan/.test(text)), pto.join("\n"));
  for (const text of pto) {
    assert.ok(/PTO|off-duty|time off/i.test(text), text);
    assert.ok(/reset/i.test(text), text);
  }
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of HEALTHCARE_MOMENTS) {
    const texts = buildHealthcareTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|sheer pink|paraffin dip|Tue 10am|reply 1 or 2|Nurses Week/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildHealthcareTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "policy-first",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the healthcare campaign", () => {
  assert.equal(
    activationNextHref("nurse-friendly"),
    "/app/campaigns?type=healthcare_nails",
  );
  assert.ok(
    freeToolSignupHref("nurse-friendly", "Luxe Nails").includes(
      "from=nurse-friendly",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildHealthcareTexts({ ...FULL, moment: "policy-first", seed: 1 });
  const b = buildHealthcareTexts({ ...FULL, moment: "policy-first", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildHealthcareTexts({ ...FULL, moment: "policy-first", seed: 0 });
  assert.notDeepEqual(a, c);
});
