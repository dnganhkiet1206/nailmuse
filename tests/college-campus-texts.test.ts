import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COLLEGE_CAMPUS_MOMENTS,
  buildCollegeCampusTexts,
  isCollegeCampusMoment,
} from "../src/lib/collegeCampusTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "recruitment week",
  lookPlan: "clean almond, soft pink",
  servicePlan: "a fresh gel manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
};

test("moments are registered", () => {
  assert.equal(COLLEGE_CAMPUS_MOMENTS.length, 3);
  for (const m of COLLEGE_CAMPUS_MOMENTS) assert.ok(isCollegeCampusMoment(m.value));
  assert.ok(!isCollegeCampusMoment("campus"));
});

test("every moment yields three respect-first, full-price texts", () => {
  for (const moment of COLLEGE_CAMPUS_MOMENTS) {
    const texts = buildCollegeCampusTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/campus|semester|side by side|rhythm|regular time|chair/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/guarantee|you will get in|bid day promise|alcohol|wine|beer|treat| cure|diagnos/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildCollegeCampusTexts({ ...FULL, moment: "back-to-campus" });
  for (const text of texts) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /recruitment week/.test(text)));
});

test("roommates row seats friends side by side", () => {
  const texts = buildCollegeCampusTexts({ ...FULL, moment: "roommates-row" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("semester rhythm sets the next chair", () => {
  const texts = buildCollegeCampusTexts({ ...FULL, moment: "semester-rhythm" });
  assert.ok(
    texts.some((text) => /rhythm|next chair|regular time/i.test(text)),
    texts.join("\n"),
  );
  assert.ok(
    texts.some((text) => /between classes|class schedule/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of COLLEGE_CAMPUS_MOMENTS) {
    const texts = buildCollegeCampusTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|soft pink|paraffin dip|Tue 10am|reply 1 or 2|recruitment/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildCollegeCampusTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "semester-rhythm",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the college campus campaign", () => {
  assert.equal(
    activationNextHref("college-campus"),
    "/app/campaigns?type=college_campus",
  );
  assert.ok(
    freeToolSignupHref("college-campus", "Luxe Nails").includes(
      "from=college-campus",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildCollegeCampusTexts({ ...FULL, moment: "back-to-campus", seed: 1 });
  const b = buildCollegeCampusTexts({ ...FULL, moment: "back-to-campus", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildCollegeCampusTexts({ ...FULL, moment: "back-to-campus", seed: 0 });
  assert.notDeepEqual(a, c);
});
