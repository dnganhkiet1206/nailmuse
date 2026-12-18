import assert from "node:assert/strict";
import { test } from "node:test";
import { groupByTime, timeGroupLabel } from "../src/lib/timeGroups.ts";

// Friday 2026-12-18 07:00 local — week starts Monday 2026-12-14.
const NOW = new Date(2026, 11, 18, 7, 0, 0);
const iso = (d: Date) => d.toISOString();

test("labels follow the local calendar", () => {
  assert.equal(timeGroupLabel(iso(new Date(2026, 11, 18, 0, 5)), NOW), "Today");
  assert.equal(timeGroupLabel(iso(new Date(2026, 11, 18, 23, 59)), NOW), "Today");
  assert.equal(timeGroupLabel(iso(new Date(2026, 11, 17, 23, 59)), NOW), "Yesterday");
  assert.equal(timeGroupLabel(iso(new Date(2026, 11, 14, 9, 0)), NOW), "This week");
  assert.equal(timeGroupLabel(iso(new Date(2026, 11, 13, 23, 59)), NOW), "Earlier");
  assert.equal(timeGroupLabel("not-a-date", NOW), "Earlier");
});

test("groupByTime keeps order, drops empty groups", () => {
  const items = [
    { id: 1, createdAt: iso(new Date(2026, 11, 18, 6, 0)) },
    { id: 2, createdAt: iso(new Date(2026, 11, 15, 6, 0)) },
    { id: 3, createdAt: iso(new Date(2026, 11, 1, 6, 0)) },
    { id: 4, createdAt: iso(new Date(2026, 11, 18, 5, 0)) },
  ];
  const groups = groupByTime(items, NOW);
  assert.deepEqual(
    groups.map((g) => [g.label, g.items.map((i) => i.id)]),
    [
      ["Today", [1, 4]],
      ["This week", [2]],
      ["Earlier", [3]],
    ],
  );
  assert.deepEqual(groupByTime([], NOW), []);
});
