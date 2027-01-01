import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MARDI_GRAS_MOMENTS,
  buildMardiGrasTexts,
  isMardiGrasMoment,
} from "../src/lib/mardiGrasTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "parade weekend",
  lookPlan: "purple French tips with a gold line",
  servicePlan: "a fresh gel manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Thu 2pm or Fri 5pm",
};

test("moments are registered", () => {
  assert.equal(MARDI_GRAS_MOMENTS.length, 3);
  for (const m of MARDI_GRAS_MOMENTS) assert.ok(isMardiGrasMoment(m.value));
  assert.ok(!isMardiGrasMoment("valentine"));
});

test("every moment yields three respect-first, full-price texts", () => {
  for (const moment of MARDI_GRAS_MOMENTS) {
    const texts = buildMardiGrasTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/mardi gras|carnival|parade|purple|refresh|rhythm|chair/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/alcohol|wine|beer|krewe|\blent\b|guarantee|heal| cure|diagnos/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildMardiGrasTexts({ ...FULL, moment: "carnival-season" });
  for (const text of texts) {
    assert.ok(/Thu 2pm or Fri 5pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /parade weekend/.test(text)));
});

test("parade row seats friends side by side", () => {
  const texts = buildMardiGrasTexts({ ...FULL, moment: "parade-row" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("valentine refresh sets the next chair", () => {
  const texts = buildMardiGrasTexts({ ...FULL, moment: "valentine-refresh" });
  assert.ok(
    texts.some((text) => /refresh|rhythm|next chair|regular time/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of MARDI_GRAS_MOMENTS) {
    const texts = buildMardiGrasTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|French tips|paraffin dip|Thu 2pm|reply 1 or 2/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildMardiGrasTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "valentine-refresh",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the mardi gras campaign", () => {
  assert.equal(
    activationNextHref("mardi-gras"),
    "/app/campaigns?type=mardi_gras",
  );
  assert.ok(
    freeToolSignupHref("mardi-gras", "Luxe Nails").includes("from=mardi-gras"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildMardiGrasTexts({ ...FULL, moment: "carnival-season", seed: 1 });
  const b = buildMardiGrasTexts({ ...FULL, moment: "carnival-season", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildMardiGrasTexts({ ...FULL, moment: "carnival-season", seed: 0 });
  assert.notDeepEqual(a, c);
});
