import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SNOWBIRD_MOMENTS,
  buildSnowbirdTexts,
  isSnowbirdMoment,
} from "../src/lib/snowbirdTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Margaret",
  occasionPlan: "friends visiting next week",
  lookPlan: "bright coral, sandal-ready",
  servicePlan: "a relaxing spa pedicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(SNOWBIRD_MOMENTS.length, 3);
  for (const m of SNOWBIRD_MOMENTS) assert.ok(isSnowbirdMoment(m.value));
  assert.ok(!isSnowbirdMoment("arrival"));
});

test("every moment yields three respectful, full-price texts", () => {
  for (const moment of SNOWBIRD_MOMENTS) {
    const texts = buildSnowbirdTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/season|chair|weekday|guests|visitors|rhythm/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/treat| cure|diabetes|arthritis|ingrown|fungus|diagnos/i.test(text),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildSnowbirdTexts({ ...FULL, moment: "arrival-week" });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Margaret/.test(text)));
});

test("visiting guests sit side by side", () => {
  const texts = buildSnowbirdTexts({ ...FULL, moment: "visiting-guests" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
  assert.ok(
    texts.some((text) => /friends visiting next week/.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of SNOWBIRD_MOMENTS) {
    const texts = buildSnowbirdTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|bright coral|paraffin dip|Tue 10am|reply 1 or 2|friends visiting/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildSnowbirdTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "season-rhythm",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the snowbird season campaign", () => {
  assert.equal(
    activationNextHref("snowbird"),
    "/app/campaigns?type=snowbird_season",
  );
  assert.ok(
    freeToolSignupHref("snowbird", "Luxe Nails").includes("from=snowbird"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildSnowbirdTexts({ ...FULL, moment: "arrival-week", seed: 1 });
  const b = buildSnowbirdTexts({ ...FULL, moment: "arrival-week", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildSnowbirdTexts({ ...FULL, moment: "arrival-week", seed: 0 });
  assert.notDeepEqual(a, c);
});
