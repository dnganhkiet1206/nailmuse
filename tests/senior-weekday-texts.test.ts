import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SENIOR_WEEKDAY_MOMENTS,
  buildSeniorWeekdayTexts,
  isSeniorWeekdayMoment,
} from "../src/lib/seniorWeekdayTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Margaret",
  occasionPlan: "your family visit next week",
  lookPlan: "soft pink, short and tidy",
  servicePlan: "a gentle manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(SENIOR_WEEKDAY_MOMENTS.length, 3);
  for (const m of SENIOR_WEEKDAY_MOMENTS)
    assert.ok(isSeniorWeekdayMoment(m.value));
  assert.ok(!isSeniorWeekdayMoment("first-visit"));
});

test("every moment yields three respectful, full-price texts", () => {
  for (const moment of SENIOR_WEEKDAY_MOMENTS) {
    const texts = buildSeniorWeekdayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(
        /weekday|calm|unhurried|friend|family|chair|rhythm/i.test(text),
        text,
      );
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/treat| cure|diabetes|circulation|arthritis|ingrown|fungus|diagnos/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildSeniorWeekdayTexts({
    ...FULL,
    moment: "weekday-calm",
  });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Margaret/.test(text)));
});

test("bring-a-friend fills two chairs side by side", () => {
  const texts = buildSeniorWeekdayTexts({
    ...FULL,
    moment: "bring-a-friend",
  });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of SENIOR_WEEKDAY_MOMENTS) {
    const texts = buildSeniorWeekdayTexts({
      salon: "  ",
      moment: moment.value,
    });
    for (const text of texts) {
      assert.ok(
        !/\$\d|soft pink|paraffin dip|Tue 10am|reply 1 or 2|family visit next week/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildSeniorWeekdayTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "weekday-calm",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the senior weekday campaign", () => {
  assert.equal(
    activationNextHref("senior-weekday"),
    "/app/campaigns?type=senior_weekday",
  );
  assert.ok(
    freeToolSignupHref("senior-weekday", "Luxe Nails").includes(
      "from=senior-weekday",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildSeniorWeekdayTexts({
    ...FULL,
    moment: "weekday-calm",
    seed: 1,
  });
  const b = buildSeniorWeekdayTexts({
    ...FULL,
    moment: "weekday-calm",
    seed: 1,
  });
  assert.deepEqual(a, b);
  const c = buildSeniorWeekdayTexts({
    ...FULL,
    moment: "weekday-calm",
    seed: 0,
  });
  assert.notDeepEqual(a, c);
});
