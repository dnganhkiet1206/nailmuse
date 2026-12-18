import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

// Point the DB at a throwaway file before importing the module under test.
process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nailmuse-test-")),
  "test.db",
);

const db = await import("../src/lib/db.ts");

function seed(count: number) {
  const user = db.createUser(`owner-${count}-${Date.now()}@luxenails.com`, "hash");
  for (let i = 0; i < count; i += 1) {
    db.insertContent(user.id, {
      kind: i % 3 === 0 ? "campaign" : "post",
      title: `Item ${i}`,
      platform: "Instagram",
      format: "Reel",
      dayLabel: "Monday",
      hook: `Hook ${i}`,
      body: "Body",
      hashtags: ["#nails"],
      visualIdea: "",
      cta: "",
      bestTime: "",
      tips: [],
      goal: "",
      channel: "",
      source: "template",
    });
  }
  return user;
}

test("listContent is bounded and pages newest-first", () => {
  const user = seed(12);
  assert.equal(db.countContent(user.id), 12);
  const page1 = db.listContent(user.id, { limit: 5 });
  const page2 = db.listContent(user.id, { limit: 5, offset: 5 });
  assert.equal(page1.length, 5);
  assert.equal(page2.length, 5);
  assert.ok(page1[0].id > page1[4].id);
  assert.ok(page1[4].id > page2[0].id);
  // Hostile/absurd limits are clamped, never unbounded.
  assert.equal(db.listContent(user.id, { limit: 0 }).length, 1);
  assert.equal(db.listContent(user.id, { limit: -50 }).length, 1);
  assert.equal(db.listContent(user.id, { limit: 999999 }).length, 12);
  assert.equal(db.listContent(user.id, { offset: -10 }).length, 12);
});

test("countContentByKind aggregates without loading rows", () => {
  const user = seed(9); // 3 campaigns (i=0,3,6), 6 posts
  const counts = db.countContentByKind(user.id);
  assert.deepEqual(counts, { posts: 6, campaigns: 3, replies: 0, used: 0 });
  const empty = db.createUser(`empty-${Date.now()}@luxenails.com`, "hash");
  assert.deepEqual(db.countContentByKind(empty.id), {
    posts: 0,
    campaigns: 0,
    replies: 0,
    used: 0,
  });
});
