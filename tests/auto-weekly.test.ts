import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import type { AutomationRule, AutomationRuleInput } from "../src/lib/db.ts";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nm-auto-weekly-")),
  "test.db",
);
// Template generation only: no AI cost, no email gating in tests.
delete process.env.AI_API_KEY;
delete process.env.OPENAI_API_KEY;
delete process.env.AI_BASE_URL;
delete process.env.RESEND_API_KEY;
delete process.env.EMAIL_FROM;

const db = await import("../src/lib/db.ts");
const auto = await import("../src/lib/autoWeekly.ts");
const { monthKey } = await import("../src/lib/plans.ts");

// Monday 2026-12-21 09:00 in Chicago (15:00 UTC).
const NOW = new Date("2026-12-21T15:00:00.000Z");
const CONSENT = "2026-12-20T15:00:00.000Z";

function rule(overrides: Partial<AutomationRule> = {}): AutomationRule {
  return {
    enabled: true,
    autoApprove: false,
    hour: 10,
    confirmLeadHours: 2,
    timeZone: "America/Chicago",
    consentAt: CONSENT,
    defaultAccountIds: [],
    lastWeeklyKey: "",
    lastWeeklyStatus: "",
    lastWeeklyAt: "",
    lastWeeklyQueued: 0,
    lastWeeklyIgSkipped: 0,
    ...overrides,
  };
}

function account(
  id: number,
  channel: "facebook_page" | "instagram" | "google_business",
  status: "connected" | "revoked" = "connected",
) {
  return {
    id,
    provider: channel === "google_business" ? ("google" as const) : ("meta" as const),
    channel,
    externalId: `ext-${id}`,
    displayName: `Channel ${id}`,
    scopes: "",
    status,
    grantId: "grant-test",
    createdAt: "",
    updatedAt: "",
    selectionExpiresAt: "",
  };
}

function connect(userId: number, channel: "facebook_page" | "instagram" | "google_business", name: string) {
  const grantId = `grant-${channel}-${name}`;
  const pending = db.upsertConnectedAccount(userId, {
    provider: channel === "google_business" ? "google" : "meta",
    channel,
    externalId: `${channel}-${name}`,
    displayName: name,
    tokenEncrypted: "encrypted-dummy",
    tokenFp: `fp-${channel}-${name}`,
    grantId,
    scopes: "",
    selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  db.confirmChannelSelection(userId, grantId, [pending.id]);
  return db.listConnectedAccounts(userId).find((a) => a.id === pending.id)!;
}

function enable(userId: number, overrides: Partial<AutomationRuleInput> = {}) {
  return db.setAutomationRule(userId, {
    enabled: true,
    autoApprove: false,
    hour: 10,
    confirmLeadHours: 2,
    timeZone: "America/Chicago",
    consentAt: CONSENT,
    defaultAccountIds: db.listConnectedAccounts(userId).map((a) => a.id),
    ...overrides,
  });
}

test("weekly due gate: enabled + consent + once per rolling week", () => {
  assert.equal(auto.weeklyDue(rule(), NOW).due, true);
  assert.equal(auto.weeklyDue(rule(), NOW).startKey, "2026-12-22");
  assert.equal(auto.weeklyDue(rule({ enabled: false }), NOW).reason, "disabled");
  assert.equal(auto.weeklyDue(rule({ consentAt: "" }), NOW).reason, "no_consent");
  assert.equal(
    auto.weeklyDue(rule({ lastWeeklyKey: "2026-12-22", lastWeeklyStatus: "queued" }), NOW).reason,
    "already_done",
  );
  // Six days later the same batch still blocks; on day 7 a new week is due.
  assert.equal(
    auto.weeklyDue(
      rule({ lastWeeklyKey: "2026-12-22", lastWeeklyStatus: "queued" }),
      new Date("2026-12-27T15:00:00.000Z"),
    ).due,
    false,
  );
  assert.equal(
    auto.weeklyDue(
      rule({ lastWeeklyKey: "2026-12-22", lastWeeklyStatus: "queued" }),
      new Date("2026-12-28T15:00:00.000Z"),
    ).due,
    true,
  );
  // Fresh claim blocks, stale claim (runner died) may be reclaimed.
  assert.equal(
    auto.weeklyDue(
      rule({ lastWeeklyKey: "2026-12-22", lastWeeklyStatus: "generating", lastWeeklyAt: NOW.toISOString() }),
      NOW,
    ).reason,
    "generating",
  );
  assert.equal(
    auto.weeklyDue(
      rule({
        lastWeeklyKey: "2026-12-22",
        lastWeeklyStatus: "generating",
        lastWeeklyAt: new Date(NOW.getTime() - 2 * 60 * 60_000).toISOString(),
      }),
      NOW,
    ).due,
    true,
  );
  assert.equal(
    auto.weeklyDue(
      rule({ lastWeeklyStatus: "generation_failed", lastWeeklyAt: NOW.toISOString() }),
      NOW,
    ).reason,
    "cooldown",
  );
});

test("salon timezone drives the week start and post hour", () => {
  // 2026-12-22T02:00Z is still Dec 21 evening in Chicago.
  assert.equal(auto.zonedDateKey(new Date("2026-12-22T02:00:00Z"), "America/Chicago"), "2026-12-21");
  assert.equal(auto.weeklyStartKey(new Date("2026-12-22T02:00:00Z"), "America/Chicago"), "2026-12-22");
  // 10:00 Chicago in December (CST, UTC-6) is 16:00 UTC.
  assert.equal(
    auto.zonedHourUtc("2026-12-22", 10, "America/Chicago").toISOString(),
    "2026-12-22T16:00:00.000Z",
  );
});

test("channel selection: default, override, disconnected and foreign ids", () => {
  const accounts = [account(1, "facebook_page"), account(2, "facebook_page"), account(3, "instagram"), account(4, "google_business", "revoked")];
  assert.deepEqual(auto.selectAutomationAccounts(accounts, []).map((a) => a.id), []); // empty = none selected, never all
  assert.deepEqual(auto.selectAutomationAccounts(accounts, [2]).map((a) => a.id), [2]);
  assert.deepEqual(auto.selectAutomationAccounts(accounts, [2], [3, 1]).map((a) => a.id), [1, 3]);
  // Ids the owner does not have (or disconnected) never select anything.
  assert.deepEqual(auto.selectAutomationAccounts(accounts, [99, 4]).map((a) => a.id), []);
  assert.deepEqual(auto.platformsForAccounts([account(1, "facebook_page"), account(2, "facebook_page"), account(3, "instagram")]), ["Facebook", "Instagram"]);
});

test("instagram assignment consumes one library photo per post, then skips", () => {
  const fb = account(1, "facebook_page");
  const ig = account(2, "instagram");
  const combos = [0, 1, 2].flatMap((postIndex) => [
    { postIndex, account: fb },
    { postIndex, account: ig },
  ]);
  const { assignments, igSkipped } = auto.assignWeeklyQueue(combos, ["photo-a"]);
  assert.equal(assignments.filter((a) => a.account.channel === "facebook_page").length, 3);
  assert.equal(assignments.filter((a) => a.account.channel === "instagram").length, 1);
  assert.equal(assignments.find((a) => a.account.channel === "instagram")?.mediaId, "photo-a");
  assert.equal(igSkipped, 2);
});

test("auto week: generates once, queues pending approval, IG uses library photos", async () => {
  const user = db.createUser("auto@salon.example", "hash", "starter");
  connect(user.id, "facebook_page", "Luxe Nails");
  connect(user.id, "instagram", "@luxenails");
  db.createPublishMedia(user.id, "photo-1", "image/jpeg", Buffer.from([0xff, 0xd8, 1]));
  db.createPublishMedia(user.id, "photo-2", "image/jpeg", Buffer.from([0xff, 0xd8, 2]));
  enable(user.id);

  const first = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(first.status, "queued");
  assert.equal(first.queued, 9); // 7 Facebook + 2 Instagram with photos
  assert.equal(first.igSkipped, 5);

  const jobs = db.listPublishJobs(user.id, 50);
  assert.equal(jobs.length, 9);
  assert.ok(jobs.every((j) => j.status === "pending_approval"));
  const igJobs = jobs.filter((j) => j.channel === "instagram");
  assert.deepEqual(igJobs.map((j) => j.mediaId).sort(), ["photo-1", "photo-2"]);
  assert.equal(db.countContent(user.id), 7);
  assert.equal(db.getUsage(user.id, monthKey(NOW)), 1);
  const saved = db.getAutomationRule(user.id);
  assert.equal(saved.lastWeeklyKey, "2026-12-22");
  assert.equal(saved.lastWeeklyStatus, "queued");
  assert.equal(saved.lastWeeklyIgSkipped, 5);

  // Cron runs every minute: the same week must never regenerate or re-queue.
  const second = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(second.status, "already_done");
  assert.equal(db.listPublishJobs(user.id, 50).length, 9);
  assert.equal(db.countContent(user.id), 7);
  assert.equal(db.getUsage(user.id, monthKey(NOW)), 1);
});

test("auto week respects the saved default Page when several are connected", async () => {
  const user = db.createUser("branches@salon.example", "hash", "starter");
  const downtown = connect(user.id, "facebook_page", "Luxe Downtown");
  const uptown = connect(user.id, "facebook_page", "Luxe Uptown");
  connect(user.id, "google_business", "Luxe Downtown Google");
  enable(user.id, { defaultAccountIds: [uptown.id] });

  const result = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(result.status, "queued");
  assert.equal(result.queued, 7);
  const jobs = db.listPublishJobs(user.id, 50);
  assert.ok(jobs.every((j) => j.accountId === uptown.id));
  assert.ok(jobs.every((j) => j.accountId !== downtown.id));
  // Saving settings again keeps the weekly guard and the channel choice.
  enable(user.id, { defaultAccountIds: [uptown.id], hour: 11 });
  const saved = db.getAutomationRule(user.id);
  assert.deepEqual(saved.defaultAccountIds, [uptown.id]);
  assert.equal(saved.lastWeeklyKey, "2026-12-22");
});

test("auto week: quota, consent and channel gates spend nothing", async () => {
  // Free plan: auto-weekly is a Starter entitlement, spends nothing.
  const freeUser = db.createUser("freeauto@salon.example", "hash", "free");
  connect(freeUser.id, "facebook_page", "Free Auto Nails");
  enable(freeUser.id);
  assert.equal((await auto.generateWeeklyForUser(freeUser.id, NOW)).status, "plan_required");
  assert.equal(db.countContent(freeUser.id), 0);

  const quotaUser = db.createUser("quota@salon.example", "hash", "starter");
  connect(quotaUser.id, "facebook_page", "Quota Nails");
  enable(quotaUser.id);
  for (let i = 0; i < 30; i += 1) db.incrementUsage(quotaUser.id, monthKey(NOW));
  const quota = await auto.generateWeeklyForUser(quotaUser.id, NOW);
  assert.equal(quota.status, "quota_reached");
  assert.equal(db.countContent(quotaUser.id), 0);
  assert.equal(db.listPublishJobs(quotaUser.id).length, 0);
  assert.equal(db.getAutomationRule(quotaUser.id).lastWeeklyStatus, "quota_reached");

  const noConsent = db.createUser("noconsent@salon.example", "hash", "starter");
  connect(noConsent.id, "facebook_page", "No Consent Nails");
  enable(noConsent.id, { consentAt: "" });
  assert.equal((await auto.generateWeeklyForUser(noConsent.id, NOW)).status, "no_consent");
  assert.equal(db.countContent(noConsent.id), 0);

  const disabled = db.createUser("disabled@salon.example", "hash", "starter");
  connect(disabled.id, "facebook_page", "Disabled Nails");
  enable(disabled.id, { enabled: false });
  assert.equal((await auto.generateWeeklyForUser(disabled.id, NOW)).status, "disabled");

  const noChannel = db.createUser("nochannel@salon.example", "hash", "starter");
  enable(noChannel.id);
  assert.equal((await auto.generateWeeklyForUser(noChannel.id, NOW)).status, "no_channel");
  assert.equal(db.getAutomationRule(noChannel.id).lastWeeklyStatus, "no_channel");
  assert.equal(db.countContent(noChannel.id), 0);
});

test("instagram-only without photos waits visibly, then queues after upload", async () => {
  const user = db.createUser("igonly@salon.example", "hash", "starter");
  connect(user.id, "instagram", "@igonly");
  enable(user.id);
  const waiting = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(waiting.status, "instagram_needs_photo");
  assert.equal(waiting.igSkipped, 7);
  assert.equal(db.countContent(user.id), 0); // no quota burned
  assert.equal(db.getUsage(user.id, monthKey(NOW)), 0);
  assert.equal(db.getAutomationRule(user.id).lastWeeklyStatus, "instagram_needs_photo");

  db.createPublishMedia(user.id, "ig-photo", "image/jpeg", Buffer.from([0xff, 0xd8, 3]));
  const queued = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(queued.status, "queued");
  assert.equal(queued.queued, 1);
  assert.equal(queued.igSkipped, 6);
});

test("autoApprove only when the owner separately enabled it", async () => {
  const user = db.createUser("autoapprove@salon.example", "hash", "starter");
  connect(user.id, "facebook_page", "Auto Approve Nails");
  enable(user.id, { autoApprove: true });
  db.recordConsentEvent({
    userId: user.id, domain: "owner_autonomous", action: "granted",
    source: "test",
  });
  const result = await auto.generateWeeklyForUser(user.id, NOW);
  assert.equal(result.queued, 7);
  assert.ok(db.listPublishJobs(user.id, 50).every((j) => j.status === "approved"));

  // Legacy rule with autoApprove but no consent-ledger grant never
  // auto-posts; jobs wait for owner approval.
  const legacy = db.createUser("legacyauto@salon.example", "hash", "starter");
  connect(legacy.id, "facebook_page", "Legacy Nails");
  enable(legacy.id, { autoApprove: true });
  await auto.generateWeeklyForUser(legacy.id, NOW);
  assert.ok(
    db.listPublishJobs(legacy.id, 50).every((j) => j.status === "pending_approval"),
  );
});

test("weekly claim is atomic and media library excludes attached/expired", () => {
  const user = db.createUser("claim@salon.example", "hash", "starter");
  const fb = connect(user.id, "facebook_page", "Claim Nails");
  enable(user.id);
  const before = db.getAutomationRule(user.id);
  assert.equal(db.claimWeeklyGeneration(user.id, "2026-12-22", before, NOW.toISOString()), true);
  assert.equal(db.claimWeeklyGeneration(user.id, "2026-12-22", before, NOW.toISOString()), false);

  db.createPublishMedia(user.id, "free-photo", "image/jpeg", Buffer.from([0xff, 0xd8]));
  db.createPublishMedia(user.id, "attached-photo", "image/jpeg", Buffer.from([0xff, 0xd8]));
  db.createPublishMedia(user.id, "expired-photo", "image/jpeg", Buffer.from([0xff, 0xd8]));
  db.createPublishJob(user.id, {
    contentItemId: null,
    accountId: fb.id,
    channel: "facebook_page",
    body: "hi",
    mediaUrl: "",
    mediaId: "attached-photo",
    scheduledAt: "2026-12-25T16:00:00.000Z",
  });
  db.getDb()
    .prepare("UPDATE publish_media SET expires_at = ? WHERE id IN ('attached-photo', 'expired-photo')")
    .run("2026-12-20T00:00:00.000Z");
  const available = db.listAvailablePublishMedia(user.id, NOW.toISOString());
  assert.deepEqual(available.map((m) => m.id), ["free-photo"]);
  // Cleanup removes the expired unused photo but never an attached one.
  db.cleanupExpiredPublishMedia(NOW.toISOString());
  assert.ok(db.getPublishMedia("attached-photo"));
  assert.equal(db.getPublishMedia("expired-photo"), null);
});

test("manual queue-week path shares channel choice and IG photo rules", () => {
  const user = db.createUser("manual@salon.example", "hash", "starter");
  const pageA = connect(user.id, "facebook_page", "Manual A");
  const pageB = connect(user.id, "facebook_page", "Manual B");
  const ig = connect(user.id, "instagram", "@manual");
  const savedRule = enable(user.id, { defaultAccountIds: [pageB.id, ig.id] });
  const posts = [1, 2].map((n) =>
    db.insertContent(user.id, {
      kind: "post",
      title: "",
      platform: "Facebook",
      format: "post",
      dayLabel: `Day ${n}`,
      hook: `Hook ${n}`,
      body: `Body ${n}`,
      hashtags: ["#nails"],
      visualIdea: "",
      cta: "",
      bestTime: "",
      tips: [],
      goal: "more_bookings",
      channel: "",
      source: "template",
    }),
  );
  // No photos yet: only the chosen Page queues, IG skips are counted.
  const first = auto.queuePostsForAccounts(
    user.id,
    posts,
    auto.selectAutomationAccounts(db.listConnectedAccounts(user.id), savedRule.defaultAccountIds),
    savedRule,
    NOW,
  );
  assert.equal(first.queued, 2);
  assert.equal(first.igSkipped, 2);
  assert.ok(db.listPublishJobs(user.id, 50).every((j) => j.accountId === pageB.id));
  assert.ok(db.listPublishJobs(user.id, 50).every((j) => j.accountId !== pageA.id));
});

test("queue-week selector: newest unused public posts only, oldest-first", () => {
  const base = { kind: "post" as const, platform: "Facebook", status: "new" as const };
  const items = [
    { ...base, id: 1, createdAt: "2026-12-01T00:00:00Z" },
    { ...base, id: 2, createdAt: "2026-12-20T00:00:00Z", status: "used" as const },
    { ...base, id: 3, createdAt: "2026-12-21T00:00:00Z", kind: "campaign" as const },
    { ...base, id: 4, createdAt: "2026-12-21T00:00:00Z", platform: "TikTok" },
    ...[5, 6, 7, 8, 9, 10, 11, 12].map((id) => ({
      ...base,
      id,
      createdAt: `2026-12-${String(id + 8).padStart(2, "0")}T00:00:00Z`,
    })),
  ];
  assert.deepEqual(auto.selectQueueWeekPosts(items).map((i) => i.id), [6, 7, 8, 9, 10, 11, 12]);
});

test("approvePendingJobs approves only the previewed snapshot", () => {
  const user = db.createUser("approve-snapshot@salon.example", "hash", "starter");
  const page = connect(user.id, "facebook_page", "Snapshot");
  const make = (body: string) => db.createPublishJob(user.id, {
    contentItemId: null,
    accountId: page.id,
    channel: "facebook_page",
    body,
    mediaUrl: "",
    mediaId: "",
    scheduledAt: "2026-12-25T16:00:00.000Z",
  });
  const previewed = make("previewed");
  const arrivedLater = make("arrived later");
  assert.equal(db.approvePendingJobs(user.id, [previewed.id]), 1);
  assert.equal(db.getPublishJob(user.id, previewed.id)?.status, "approved");
  assert.equal(db.getPublishJob(user.id, arrivedLater.id)?.status, "pending_approval");
  assert.equal(db.approvePendingJobs(user.id + 999, [arrivedLater.id]), 0);
});
