import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesSearchQuery, normalizeSearchText } from "../src/lib/search.ts";

test("normalize strips Vietnamese diacritics and đ", () => {
  assert.equal(normalizeSearchText("Móng Đẹp Ước"), "mong dep uoc");
  assert.equal(normalizeSearchText("  Gel-X  "), "  gel-x  ");
});

test("search matches without accents, in either direction", () => {
  assert.equal(matchesSearchQuery("mong dep", ["Móng đẹp cho mùa hè"]), true);
  assert.equal(matchesSearchQuery("móng đẹp", ["Mong dep cho mua he"]), true);
  assert.equal(matchesSearchQuery("da nang", ["Tiệm ở Đà Nẵng"]), true);
});

test("every token must match, across different fields", () => {
  const fields = ["Spring gel special", "Book your set today", "#gelx"];
  assert.equal(matchesSearchQuery("spring gelx", fields), true);
  assert.equal(matchesSearchQuery("spring acrylic", fields), false);
});

test("empty or whitespace query matches everything", () => {
  assert.equal(matchesSearchQuery("", ["anything"]), true);
  assert.equal(matchesSearchQuery("   ", ["anything"]), true);
});
