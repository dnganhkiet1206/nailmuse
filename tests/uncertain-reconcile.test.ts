import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "polisha-reconcile-")),
  "test.db",
);
process.env.PUBLISHING_TOKEN_KEY = randomBytes(32).toString("base64");

const db = await import("../src/lib/db.ts");
const pub = await import("../src/lib/publishing.ts");
const svc = await import("../src/lib/publishService.ts");

let seq = 0;
function makeUncertainJob() {
  seq += 1;
  const user = db.createUser(`reconcile-${seq}@example.com`, "hash", "free");
  const pending = db.upsertConnectedAccount(user.id, {
    provider: "meta",
    channel: "facebook_page",
    externalId: `ext-${seq}`,
    displayName: "Page",
    tokenEncrypted: pub.encryptToken("tok"),
    tokenFp: pub.tokenFingerprint("tok"),
    grantId: `grant-${seq}`,
    scopes: "",
    selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  db.confirmChannelSelection(user.id, `grant-${seq}`, [pending.id]);
  const job = db.createPublishJob(user.id, {
    contentItemId: null,
    accountId: pending.id,
    channel: "facebook_page",
    body: "Fresh set today",
    mediaUrl: "",
    scheduledAt: "",
    status: "approved",
  });
  // Simulate the lost-response outcome the runner records.
  const moved = db.transitionPublishJob(user.id, job.id, ["approved"], {
    status: "uncertain",
    error: "response lost",
  });
  assert.equal(moved, true);
  return { user, job };
}

test("owner confirms uncertain post is live: closes as published, never re-sends", () => {
  const { user, job } = makeUncertainJob();
  const done = svc.confirmPublishJobLive(user.id, job.id);
  assert.equal(done?.status, "published");
  assert.equal(done?.error, "");
  assert.ok(done?.publishedAt);
  // Idempotent: a second confirm is a no-op read, state unchanged.
  const again = svc.confirmPublishJobLive(user.id, job.id);
  assert.equal(again?.status, "published");
  assert.equal(again?.publishedAt, done?.publishedAt);
});

test("confirm-live only fires from uncertain; cancelled/other-owner jobs untouched", () => {
  const { user, job } = makeUncertainJob();
  // Another owner cannot reconcile someone else's job.
  assert.equal(svc.confirmPublishJobLive(user.id + 999, job.id), null);
  assert.equal(db.getPublishJob(user.id, job.id)?.status, "uncertain");
  // Cancel wins the race: confirm afterwards must not resurrect it.
  assert.equal(svc.cancelPublishJob(user.id, job.id), true);
  const after = svc.confirmPublishJobLive(user.id, job.id);
  assert.equal(after?.status, "cancelled");
});
