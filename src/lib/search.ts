// Accent-insensitive, multi-token text search for the library.
// Salon owners often type Vietnamese without diacritics ("mong dep" should
// find "móng đẹp"), and multi-word queries should narrow, not widen:
// every token must appear somewhere in the item's searchable text.

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export function matchesSearchQuery(query: string, fields: string[]): boolean {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeSearchText(fields.join("\n"));
  return tokens.every((token) => haystack.includes(token));
}
