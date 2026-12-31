import assert from "node:assert/strict";
import { test } from "node:test";
import {
  VACATION_MOMENTS,
  buildVacationTexts,
  isVacationMoment,
} from "../src/lib/vacationTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "your cruise next week",
  lookPlan: "bright coral, sandal-ready",
  servicePlan: "a gel manicure and gel pedicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(VACATION_MOMENTS.length, 3);
  for (const m of VACATION_MOMENTS) assert.ok(isVacationMoment(m.value));
  assert.ok(!isVacationMoment("before"));
});

test("every moment yields three care-first, full-price texts", () => {
  for (const moment of VACATION_MOMENTS) {
    const texts = buildVacationTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/trip|chair|travel|home|before/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/treat| cure|diabetes|arthritis|ingrown|fungus|diagnos|lasts \d|guarantee/i.test(text),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildVacationTexts({ ...FULL, moment: "before-you-go" });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /1–3 days|day or two/i.test(text)));
});

test("travel buddies sit side by side", () => {
  const texts = buildVacationTexts({ ...FULL, moment: "travel-buddies" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
  assert.ok(
    texts.some((text) => /your cruise next week/.test(text)),
    texts.join("\n"),
  );
});

test("welcome home resets into a rhythm", () => {
  const texts = buildVacationTexts({ ...FULL, moment: "welcome-home" });
  assert.ok(
    texts.some((text) => /welcome home|back from|home again/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of VACATION_MOMENTS) {
    const texts = buildVacationTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|bright coral|paraffin dip|Tue 10am|reply 1 or 2|cruise/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildVacationTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "welcome-home",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the vacation trip campaign", () => {
  assert.equal(
    activationNextHref("vacation"),
    "/app/campaigns?type=vacation_trip",
  );
  assert.ok(
    freeToolSignupHref("vacation", "Luxe Nails").includes("from=vacation"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildVacationTexts({ ...FULL, moment: "before-you-go", seed: 1 });
  const b = buildVacationTexts({ ...FULL, moment: "before-you-go", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildVacationTexts({ ...FULL, moment: "before-you-go", seed: 0 });
  assert.notDeepEqual(a, c);
});
