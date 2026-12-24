import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "nm-free-abuse-")), "test.db");
const db = await import("../src/lib/db.ts");
const publish = await import("../src/lib/publishService.ts");

const month = new Date().toISOString().slice(0, 7);
const item = {
  kind: "post", title: "t", platform: "Facebook", format: "post", dayLabel: "",
  hook: "h", body: "b", hashtags: [], visualIdea: "", cta: "", bestTime: "",
  tips: [], goal: "", channel: "Facebook", source: "ai",
} as never;

test("alias accounts of one inbox share one free quota pool", () => {
  const a = db.createUser("pool.owner@gmail.com", "hash", "free");
  const b = db.createUser("poolowner+2@googlemail.com", "hash", "free");
  for (let i = 0; i < 7; i += 1) {
    assert.ok(db.insertContentBatchWithUsage(a.id, [item], month, 7));
  }
  // Second alias sees the pool exhausted, not a fresh 7.
  assert.equal(db.getUsage(b.id, month), 7);
  assert.equal(db.insertContentBatchWithUsage(b.id, [item], month, 7), null);
  assert.equal(db.insertContentBatchWithUsage(a.id, [item], month, 7), null);
});

test("email change then delete cannot launder quota or referral", async () => {
  const host = db.createUser("launder-host@salon.example", "hash", "free");
  const user = db.createUser("launder-a@salon.example", "hash", "free", false, host.id);
  db.insertContentBatchWithUsage(user.id, [item], month, 99);
  db.insertContentBatchWithUsage(user.id, [item], month, 99);
  const token = "launder-token-1234567890";
  const hash = createHash("sha256").update(token).digest("hex");
  db.getDb().prepare(
    "INSERT INTO email_changes (token_hash, user_id, new_email, locale, expires_at, used_at, created_at) VALUES (?, ?, ?, 'en', ?, '', ?)",
  ).run(hash, user.id, "launder-b@salon.example",
    new Date(Date.now() + 3600_000).toISOString(), new Date().toISOString());
  const changed = db.consumeEmailChange(hash, user.id, "launder-b@salon.example");
  assert.equal(changed.ok, true);
  db.deleteUser(user.id);
  const again = db.createUser("launder-a@salon.example", "hash", "free", false, host.id);
  assert.equal(db.getUsage(again.id, month), 2);
  // Referral history stamped under the old identity too.
  const raw = db.getDb();
  raw.prepare("UPDATE users SET plan = 'starter' WHERE id = ?").run(again.id);
  assert.equal(db.referralBonus(host.id), 0);
});

test("free tier cannot drain the whole daily AI budget; paid reserve holds", () => {
  const limit = 10;
  let freeOk = 0;
  for (let i = 0; i < 20; i += 1) if (db.claimAiDailyCall(limit, true)) freeOk += 1;
  assert.equal(freeOk, 6); // 60% share
  let paidOk = 0;
  for (let i = 0; i < 20; i += 1) if (db.claimAiDailyCall(limit, false)) paidOk += 1;
  assert.equal(paidOk, 4); // reserved remainder still available to paid
});

test("durable rate limit survives as a hard cap", () => {
  assert.equal(db.claimDurableRate("test-key", 2, 60_000), true);
  assert.equal(db.claimDurableRate("test-key", 2, 60_000), true);
  assert.equal(db.claimDurableRate("test-key", 2, 60_000), false);
});

test("publish gate: downgrade pauses jobs, Starter capped at one channel", async () => {
  const user = db.createUser("pubgate@salon.example", "hash", "starter");
  const raw = db.getDb();
  const insertAccount = (channel: string, ext: string) => {
    const info = raw.prepare(
      `INSERT INTO connected_accounts (user_id, provider, channel, external_id, display_name, token_encrypted, scopes, status, created_at, updated_at)
       VALUES (?, 'meta', ?, ?, 'Page', 'x', '', 'connected', ?, ?)`,
    ).run(user.id, channel, ext, new Date().toISOString(), new Date().toISOString());
    return Number(info.lastInsertRowid);
  };
  const fb = insertAccount("facebook", "fb1");
  const ig = insertAccount("instagram", "ig1");
  assert.equal(publish.publishAllowedForChannel(user.id, "facebook"), true);
  assert.equal(publish.publishAllowedForChannel(user.id, "instagram"), false);
  const job = db.createPublishJob(user.id, {
    contentItemId: null, accountId: ig, channel: "instagram", body: "hi",
    mediaUrl: "", mediaId: undefined, scheduledAt: new Date(Date.now() - 1000).toISOString(),
    status: "approved",
  });
  let providerCalled = false;
  await publish.runPublishJob(user.id, job, (async () => {
    providerCalled = true;
    return new Response("{}", { status: 200 });
  }) as typeof fetch, 1);
  assert.equal(providerCalled, false);
  assert.match(db.getPublishJob(user.id, job.id)?.error ?? "", /plan_paused/);
  // Downgrade to free: even the first channel pauses, job kept.
  raw.prepare("UPDATE users SET plan = 'free' WHERE id = ?").run(user.id);
  assert.equal(publish.publishAllowedForChannel(user.id, "facebook"), false);
  const approved = await publish.approvePublishJob(user.id, job.id);
  assert.equal(approved?.status, "approved");
  void fb;
});

test("client plan cap enforced at the data layer for every path", () => {
  const user = db.createUser("cap@salon.example", "hash", "free");
  const raw = db.getDb();
  const insert = raw.prepare(
    "INSERT INTO clients (user_id, name, phone, email, service, last_visit, cycle_days, created_at) VALUES (?, 'C', '', '', 'Gel', '2026-12-01', 21, ?)",
  );
  for (let i = 0; i < 100; i += 1) insert.run(user.id, new Date().toISOString());
  assert.throws(
    () => db.createClient(user.id, { name: "One more", phone: "", service: "Gel", lastVisit: "2026-12-01", cycleDays: 21 }),
    /client_limit_reached/,
  );
});
