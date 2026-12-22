import assert from "node:assert/strict";
import { test } from "node:test";
import {
  COMPARISONS,
  POLISHA_PRICE,
  comparisonTotal,
  formatMoney,
  getComparison,
} from "../src/lib/comparisons.ts";
import { PLANS } from "../src/lib/plans.ts";

test("five competitor pages with unique slugs and search-intent titles", () => {
  assert.equal(COMPARISONS.length, 5);
  assert.equal(new Set(COMPARISONS.map((c) => c.slug)).size, 5);
  for (const comparison of COMPARISONS) {
    assert.ok(comparison.slug.startsWith("polisha-vs-"), comparison.slug);
    assert.ok(comparison.title.includes(comparison.name), comparison.title);
    assert.ok(comparison.description.length >= 80, comparison.slug);
    assert.equal(getComparison(comparison.slug), comparison);
    // Honest pages: credit strengths, name gaps, answer real questions.
    assert.ok(comparison.goodAt.length >= 3, comparison.slug);
    assert.ok(comparison.gaps.length >= 3, comparison.slug);
    assert.ok(comparison.faqs.length >= 3, comparison.slug);
    assert.ok(comparison.rows.length >= 8, comparison.slug);
  }
  assert.equal(getComparison("polisha-vs-nobody"), undefined);
});

test("Polisha price on comparison pages always matches the real Starter plan", () => {
  const starter = PLANS.find((plan) => plan.id === "starter");
  assert.ok(starter);
  assert.equal(POLISHA_PRICE, starter.price);
  for (const comparison of COMPARISONS) {
    const polishaLine = comparison.costLines.find((line) =>
      line.label.includes("Polisha"),
    );
    assert.ok(polishaLine, comparison.slug);
    assert.equal(polishaLine.monthly, starter.price, comparison.slug);
  }
});

test("cost examples add up from public list prices", () => {
  const fresha = getComparison("polisha-vs-fresha")!;
  // Six chairs at $14.95/member = $89.70 before the 20% marketplace fee.
  assert.ok(Math.abs(comparisonTotal(fresha) - (89.7 + POLISHA_PRICE)) < 0.001);
  const vagaro = getComparison("polisha-vs-vagaro")!;
  assert.equal(comparisonTotal(vagaro), 30 + 20 + POLISHA_PRICE);
  const gloss = getComparison("polisha-vs-glossgenius")!;
  // Standard + Polisha stays under the Gold tier ($48 annual) it replaces.
  assert.ok(comparisonTotal(gloss) < 48);
  assert.equal(formatMoney(89.7), "$89.70");
  assert.equal(formatMoney(19), "$19");
});

test("comparison copy never promises prepaid money from salon clients", () => {
  const banned = /gift card|deposit|prepaid|membership package/i;
  for (const comparison of COMPARISONS) {
    const text = JSON.stringify(comparison);
    assert.ok(!banned.test(text), `${comparison.slug} mentions prepaid money`);
    // Positioning stays alongside, never a forced migration.
    assert.ok(/alongside|next to|keep/i.test(text), comparison.slug);
  }
});

test("Benadep and GoStarTop pages quote checked prices with source and date", () => {
  const benadep = getComparison("polisha-vs-benadep")!;
  const benadepText = JSON.stringify(benadep);
  assert.ok(benadepText.includes("$39/month or $390/year"), "AI Marketing price");
  assert.ok(benadepText.includes("$199/month"), "BenaPro price");
  assert.ok(benadep.sourceNote?.includes("workspace.benadep.com/ai-marketing-suite"));
  assert.ok(benadep.sourceNote?.includes("December 22, 2026"));
  // Either/or pricing must never be totalled into a fake stack.
  assert.equal(benadep.costMode, "alternative");
  assert.ok(benadep.costNote.includes("not a stack"));
  assert.ok(benadepText.includes("0%"), "0% commission positioning");

  const gostartop = getComparison("polisha-vs-gostartop")!;
  const gostartopText = JSON.stringify(gostartop);
  assert.ok(gostartopText.includes("Free up to 3 Pages"));
  assert.ok(gostartopText.includes("Unlimited $10/month"));
  assert.ok(gostartop.sourceNote?.includes("inbox.gostartop.com"));
  assert.ok(gostartop.sourceNote?.includes("December 22, 2026"));
  // Honest credit: the page admits the free plan beats Polisha on inbox price.
  assert.ok(/free plan/i.test(gostartopText));
  assert.equal(comparisonTotal(gostartop), 10 + POLISHA_PRICE);
});
