import assert from "node:assert/strict";
import test from "node:test";
import {
  AUDIENCE_SETS,
  SERVICE_TEMPLATES,
  SPECIALTY_SETS,
  applyChipSet,
  applyServiceTemplate,
  chipIsActive,
  formatChipList,
  formatServiceRows,
  parseChipList,
  parseServiceRows,
  toggleChip,
} from "../src/lib/profileTemplates.ts";

test("service templates: several US salon types, sample prices on every row", () => {
  assert.ok(SERVICE_TEMPLATES.length >= 5);
  const ids = SERVICE_TEMPLATES.map((t) => t.id);
  for (const expected of ["everyday", "gel-acrylic", "luxury-spa", "pedicure-focused"]) {
    assert.ok(ids.includes(expected), expected);
  }
  for (const template of SERVICE_TEMPLATES) {
    assert.ok(template.labelEn && template.labelVi, template.id);
    assert.ok(template.rows.length >= 6, template.id);
    for (const row of template.rows) {
      assert.ok(row.name, template.id);
      assert.match(row.price, /^(from )?\$\d+\+?$/, `${template.id}: ${row.name}`);
    }
  }
});

test("apply template: replace overwrites only on request, add keeps owner prices", () => {
  const mine = [
    { name: "Gel Manicure", price: "$52" },
    { name: "My Signature Set", price: "$80" },
  ];
  const template = SERVICE_TEMPLATES[0];
  const added = applyServiceTemplate(mine, template, "add");
  // Owner's Gel Manicure price survives; no duplicate names.
  assert.equal(added.find((r) => r.name === "Gel Manicure")?.price, "$52");
  assert.equal(
    added.filter((r) => r.name.toLowerCase() === "gel manicure").length,
    1,
  );
  assert.ok(added.some((r) => r.name === "My Signature Set"));
  assert.ok(added.length > mine.length);

  const replaced = applyServiceTemplate(mine, template, "replace");
  assert.deepEqual(replaced, template.rows);
});

test("service rows parse/format round-trip merges services + priceList once", () => {
  const rows = parseServiceRows(
    "Gel Manicure $45\nClassic Pedicure\nCustom Nail Art from $10",
    "Gel Manicure $48\nGel-X Extensions $65",
  );
  assert.deepEqual(rows, [
    { name: "Gel Manicure", price: "$48" }, // priceList price wins
    { name: "Classic Pedicure", price: "" },
    { name: "Custom Nail Art", price: "from $10" },
    { name: "Gel-X Extensions", price: "$65" },
  ]);
  const formatted = formatServiceRows(rows);
  assert.match(formatted.services, /Classic Pedicure/);
  assert.doesNotMatch(formatted.priceList, /Classic Pedicure/);
  assert.match(formatted.priceList, /Gel Manicure \$48/);

  // Onboarding comma format still parses.
  assert.deepEqual(parseServiceRows("Gel manicure, Pedicure"), [
    { name: "Gel manicure", price: "" },
    { name: "Pedicure", price: "" },
  ]);
  // Bare price typed by owner normalizes.
  assert.equal(formatServiceRows([{ name: "Gel", price: "45+" }]).priceList, "Gel $45+");
});

test("specialty sets/chips: toggle, add-missing keeps manual text, replace is explicit", () => {
  assert.ok(SPECIALTY_SETS.length >= 5);
  let value = "My own specialty";
  value = applyChipSet(value, SPECIALTY_SETS[0], "add");
  assert.match(value, /My own specialty/);
  assert.match(value, /Gel-X extensions/);
  // Re-applying adds nothing twice.
  assert.equal(applyChipSet(value, SPECIALTY_SETS[0], "add"), value);

  const replaced = applyChipSet(value, SPECIALTY_SETS[0], "replace");
  assert.doesNotMatch(replaced, /My own specialty/);

  const toggled = toggleChip(replaced, "Chrome nails");
  assert.equal(chipIsActive(toggled, "Chrome nails"), false);
  assert.equal(chipIsActive(toggleChip(toggled, "Chrome nails"), "chrome nails"), true);
  // Manual free text outside the chip list survives toggling.
  assert.match(toggleChip("Hand-painted art, Chrome nails", "French tips"), /Hand-painted art/);
});

test("audience sets/chips: same no-overwrite contract", () => {
  assert.ok(AUDIENCE_SETS.length >= 4);
  const mine = "Vietnamese community nearby";
  const added = applyChipSet(mine, AUDIENCE_SETS[0], "add");
  assert.match(added, /Vietnamese community nearby/);
  assert.match(added, /Local regulars/);
  assert.deepEqual(parseChipList(formatChipList(["A", "a", " B "])), ["A", "B"]);
});
