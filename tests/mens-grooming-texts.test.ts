import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MENS_GROOMING_MOMENTS,
  buildMensGroomingTexts,
  isMensGroomingMoment,
} from "../src/lib/mensGroomingTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Marcus",
  occasionPlan: "the wedding next month",
  lookPlan: "matte clear, no shine",
  servicePlan: "a men's manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 12pm or Thu 5pm",
};

test("moments are registered", () => {
  assert.equal(MENS_GROOMING_MOMENTS.length, 3);
  for (const m of MENS_GROOMING_MOMENTS) assert.ok(isMensGroomingMoment(m.value));
  assert.ok(!isMensGroomingMoment("policy-first"));
});

test("every moment yields three welcoming, full-price texts", () => {
  for (const moment of MENS_GROOMING_MOMENTS) {
    const texts = buildMensGroomingTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(
        /first|weekday|maintenance|rhythm|event|wedding|photos|chair/i.test(text),
        text,
      );
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount|real men|man up/i.test(text),
        text,
      );
      assert.ok(
        !/treat| cure|ingrown|fungus|diagnos/i.test(text),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildMensGroomingTexts({ ...FULL, moment: "weekday-rhythm" });
  for (const text of texts) {
    assert.ok(/Tue 12pm or Thu 5pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Marcus/.test(text)));
});

test("first visit says no polish is needed", () => {
  const texts = buildMensGroomingTexts({ ...FULL, moment: "first-visit" });
  assert.ok(texts.some((text) => /no polish needed/i.test(text)), texts.join("\n"));
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of MENS_GROOMING_MOMENTS) {
    const texts = buildMensGroomingTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|matte clear|paraffin dip|Tue 12pm|reply 1 or 2|wedding next month/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildMensGroomingTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "first-visit",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the mens grooming campaign", () => {
  assert.equal(
    activationNextHref("mens-manicure"),
    "/app/campaigns?type=mens_grooming",
  );
  assert.ok(
    freeToolSignupHref("mens-manicure", "Luxe Nails").includes(
      "from=mens-manicure",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildMensGroomingTexts({ ...FULL, moment: "first-visit", seed: 1 });
  const b = buildMensGroomingTexts({ ...FULL, moment: "first-visit", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildMensGroomingTexts({ ...FULL, moment: "first-visit", seed: 0 });
  assert.notDeepEqual(a, c);
});
