import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Owner rule 24/12/2026: never repeat the same image across screens, and
 * every sample visual must mean something (show the result/next step).
 * This guard fails if a static /images/* asset is used in more than one
 * component file, or if the removed repeated stock photo comes back.
 */
function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory()
      ? tsxFiles(path)
      : path.endsWith(".tsx")
        ? [path]
        : [];
  });
}

test("no static image is repeated across screens", () => {
  const usage = new Map<string, string[]>();
  for (const file of tsxFiles("src")) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/\/images\/[\w.-]+/g)) {
      const list = usage.get(match[0]) ?? [];
      list.push(file);
      usage.set(match[0], list);
    }
  }
  for (const [image, files] of usage) {
    assert.equal(
      files.length,
      1,
      `${image} is used ${files.length} times (${files.join(", ")}); ` +
        "use a meaningful per-screen preview instead of repeating a photo",
    );
  }
  assert.equal(usage.has("/images/manicure.webp"), false);
});

test("sample previews are labelled as samples in both languages", () => {
  const source = readFileSync("src/components/MeaningfulPreviews.tsx", "utf8");
  assert.match(source, /Sample/);
  assert.match(source, /Mẫu/);
  // Decorative mini-visuals stay out of the accessibility tree; the board
  // carries one clear label instead of seven repeated rows.
  assert.match(source, /role="img"/);
  assert.match(source, /aria-hidden="true"/);
});
