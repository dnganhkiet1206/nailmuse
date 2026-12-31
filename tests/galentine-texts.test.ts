import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GALENTINE_MOMENTS,
  buildGalentineTexts,
  isGalentineMoment,
} from "../src/lib/galentineTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "Galentine's Saturday",
  lookPlan: "one tiny heart accent",
  servicePlan: "a fresh gel manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Fri 5pm or Sat 11am",
};

test("moments are registered", () => {
  assert.equal(GALENTINE_MOMENTS.length, 3);
  for (const m of GALENTINE_MOMENTS) assert.ok(isGalentineMoment(m.value));
  assert.ok(!isGalentineMoment("valentine"));
});

test("every moment yields three respect-first, full-price texts", () => {
  for (const moment of GALENTINE_MOMENTS) {
    const texts = buildGalentineTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/galentine|side by side|refresh|rhythm|row|chair/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/single|dating|alcohol|wine|beer|guarantee|treat| cure|diagnos/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildGalentineTexts({ ...FULL, moment: "plan-the-row" });
  for (const text of texts) {
    assert.ok(/Fri 5pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /Galentine's Saturday/.test(text)));
});

test("matching accent seats friends side by side", () => {
  const texts = buildGalentineTexts({ ...FULL, moment: "matching-accent" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("march refresh sets the next chair", () => {
  const texts = buildGalentineTexts({ ...FULL, moment: "march-refresh" });
  assert.ok(
    texts.some((text) => /refresh|rhythm|next chair|regular time/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of GALENTINE_MOMENTS) {
    const texts = buildGalentineTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|tiny heart|paraffin dip|Fri 5pm|reply 1 or 2/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildGalentineTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "march-refresh",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the galentine campaign", () => {
  assert.equal(
    activationNextHref("galentine"),
    "/app/campaigns?type=galentine_party",
  );
  assert.ok(
    freeToolSignupHref("galentine", "Luxe Nails").includes("from=galentine"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildGalentineTexts({ ...FULL, moment: "plan-the-row", seed: 1 });
  const b = buildGalentineTexts({ ...FULL, moment: "plan-the-row", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildGalentineTexts({ ...FULL, moment: "plan-the-row", seed: 0 });
  assert.notDeepEqual(a, c);
});
