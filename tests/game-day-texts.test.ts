import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GAME_DAY_MOMENTS,
  buildGameDayTexts,
  isGameDayMoment,
} from "../src/lib/gameDayTexts.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  occasionPlan: "the big game Sunday",
  lookPlan: "team colors, one accent nail",
  servicePlan: "a fresh gel manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Thu 2pm or Sat 11am",
};

test("moments are registered", () => {
  assert.equal(GAME_DAY_MOMENTS.length, 3);
  for (const m of GAME_DAY_MOMENTS) assert.ok(isGameDayMoment(m.value));
  assert.ok(!isGameDayMoment("super-bowl"));
});

test("every moment yields three respect-first, full-price texts", () => {
  for (const moment of GAME_DAY_MOMENTS) {
    const texts = buildGameDayTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    for (const text of texts) {
      assert.ok(/Luxe Nails/.test(text), text);
      assert.ok(/game|party|side by side|reset|rhythm|chair/i.test(text), text);
      assert.ok(
        !/deposit|gift card|membership|prepaid|% off|discount/i.test(text),
        text,
      );
      assert.ok(
        !/logo|guarantee|will win|alcohol|wine|beer|bet|treat| cure|diagnos/i.test(
          text,
        ),
        text,
      );
    }
  }
});

test("owner facts appear only when chosen, with reply 1 or 2", () => {
  const texts = buildGameDayTexts({ ...FULL, moment: "party-ready" });
  for (const text of texts) {
    assert.ok(/Thu 2pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  assert.ok(texts.some((text) => /Maya/.test(text)));
  assert.ok(texts.some((text) => /big game Sunday/.test(text)));
});

test("watch party row seats friends side by side", () => {
  const texts = buildGameDayTexts({ ...FULL, moment: "watch-party-row" });
  assert.ok(
    texts.some((text) => /side by side/i.test(text)),
    texts.join("\n"),
  );
});

test("after-game refresh sets the next chair", () => {
  const texts = buildGameDayTexts({ ...FULL, moment: "after-game-refresh" });
  assert.ok(
    texts.some((text) => /reset|rhythm|next chair|regular time/i.test(text)),
    texts.join("\n"),
  );
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of GAME_DAY_MOMENTS) {
    const texts = buildGameDayTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|team colors|paraffin dip|Thu 2pm|reply 1 or 2|Valentine/i.test(
          text,
        ),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildGameDayTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "after-game-refresh",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the game day campaign", () => {
  assert.equal(
    activationNextHref("game-day"),
    "/app/campaigns?type=game_day",
  );
  assert.ok(
    freeToolSignupHref("game-day", "Luxe Nails").includes("from=game-day"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildGameDayTexts({ ...FULL, moment: "party-ready", seed: 1 });
  const b = buildGameDayTexts({ ...FULL, moment: "party-ready", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildGameDayTexts({ ...FULL, moment: "party-ready", seed: 0 });
  assert.notDeepEqual(a, c);
});
