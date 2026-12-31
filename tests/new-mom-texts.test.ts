import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NEW_MOM_MOMENTS,
  buildNewMomTexts,
  isNewMomMoment,
} from "../src/lib/newMomTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "your first week back at work",
  lookPlan: "short and smooth, soft pink",
  servicePlan: "a gentle manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(NEW_MOM_MOMENTS.length, 3);
  for (const m of NEW_MOM_MOMENTS) assert.ok(isNewMomMoment(m.value));
  assert.ok(!isNewMomMoment("reset"));
});

test("every moment yields three care-first, full-price texts", () => {
  for (const moment of NEW_MOM_MOMENTS) {
    const texts = buildNewMomTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/chair|quiet|rhythm|side by side/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/treat| cure|diabetes|arthritis|ingrown|fungus|diagnos|guarantee|breastfeed|baby weight|bounce back/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildNewMomTexts({ ...FULL, moment: "first-reset" });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /quiet hour|missed you/i.test(text)));
});

test("bring your person seats two side by side", () => {
  const texts = buildNewMomTexts({ ...FULL, moment: "bring-your-person" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("back to rhythm sets the next chair", () => {
  const texts = buildNewMomTexts({ ...FULL, moment: "back-to-rhythm" });
  assert.ok(
    texts.some((text) => /rhythm|next chair|regular time/i.test(text)),
    texts.join("\n"),
  );
  assert.ok(
    texts.some((text) => /your first week back at work/.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of NEW_MOM_MOMENTS) {
    const texts = buildNewMomTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|soft pink|paraffin dip|Tue 10am|reply 1 or 2|back at work/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildNewMomTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "back-to-rhythm",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the new mom reset campaign", () => {
  assert.equal(
    activationNextHref("new-mom"),
    "/app/campaigns?type=new_mom_reset",
  );
  assert.ok(
    freeToolSignupHref("new-mom", "Luxe Nails").includes("from=new-mom"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildNewMomTexts({ ...FULL, moment: "first-reset", seed: 1 });
  const b = buildNewMomTexts({ ...FULL, moment: "first-reset", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildNewMomTexts({ ...FULL, moment: "first-reset", seed: 0 });
  assert.notDeepEqual(a, c);
});
