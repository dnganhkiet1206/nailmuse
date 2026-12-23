import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TECH_CHANGE_MOMENTS,
  buildTechChangeTexts,
  isTechChangeMoment,
} from "../src/lib/techChangeTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  leavingTech: "Mai",
  newTech: "Linh",
  newTechStrength: "gentle with sensitive cuticles and loves a clean French",
  openings: "Thu 2pm or Sat 11am",
  welcomePerk: "a free accent nail",
  notesSaved: true,
  contact: "book at luxenails.example",
};

test("every moment yields three distinct warm texts with names, openings, saved notes", () => {
  for (const moment of TECH_CHANGE_MOMENTS) {
    const texts = buildTechChangeTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Linh"), text);
      assert.ok(text.includes("Thu 2pm or Sat 11am"), text);
      assert.ok(text.includes("saved here"), text);
      assert.ok(text.includes("a free accent nail"), text);
      assert.ok(text.length <= 800, `${text.length}: ${text}`);
      // Never badmouths, never prepaid client money, never invented.
      assert.ok(
        !/undefined|NaN|\[object|fired|quit on|stole|deposit|prepay|gift card|membership|package/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isTechChangeMoment(moment.value));
  }
  assert.equal(isTechChangeMoment("story"), false);
});

test("regulars hear it from the salon first; follow-up has no pressure", () => {
  const tell = buildTechChangeTexts({ ...FULL, moment: "tell-regulars" });
  assert.ok(tell.every((t) => t.includes("Mai")), tell.join("\n"));
  assert.ok(tell.some((t) => /hear this from us first/i.test(t)));
  assert.ok(tell.every((t) => /wish|grateful|best wishes/i.test(t)));
  const quiet = buildTechChangeTexts({ ...FULL, moment: "quiet-followup" });
  assert.ok(
    quiet.every((t) => /no pressure|no rush|whenever/i.test(t)),
    quiet.join("\n"),
  );
});

test("names, openings and perks are only the owner's words — blank invents nothing", () => {
  for (const moment of TECH_CHANGE_MOMENTS) {
    const texts = buildTechChangeTexts({
      salon: "Luxe Nails",
      moment: moment.value,
    });
    for (const text of texts) {
      assert.ok(!/\$\d|%|\d\s*(am|pm)\b|free accent/i.test(text), text);
      assert.ok(!/saved here/.test(text), text);
      assert.ok(/[Yy]our technician|another member of our team/.test(text), text);
    }
  }
});

test("notesSaved off removes the promise; empty inputs fall back and shuffle rotates", () => {
  const noNotes = buildTechChangeTexts({
    ...FULL,
    notesSaved: false,
    moment: "tell-regulars",
  });
  assert.ok(noNotes.every((t) => !/saved here/.test(t)));

  const texts = buildTechChangeTexts({ salon: "  ", moment: "meet-new-tech" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  const shuffled = buildTechChangeTexts({
    salon: "",
    moment: "meet-new-tech",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
