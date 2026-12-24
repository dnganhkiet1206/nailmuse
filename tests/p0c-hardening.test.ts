import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "polisha-p0c-")),
  "test.db",
);
process.env.PUBLISHING_TOKEN_KEY = randomBytes(32).toString("base64");
process.env.META_APP_ID = "meta-app";
process.env.META_APP_SECRET = "meta-secret";
process.env.GOOGLE_CLIENT_ID = "google-id";
process.env.GOOGLE_CLIENT_SECRET = "google-secret";
process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_dummy";
process.env.STRIPE_PRICE_STARTER = "price_starter";
process.env.STRIPE_PRICE_PRO = "price_pro";
process.env.NEXT_PUBLIC_APP_URL = "";

const db = await import("../src/lib/db.ts");
const pub = await import("../src/lib/publishing.ts");
const svc = await import("../src/lib/publishService.ts");
const stripe = await import("../src/lib/stripe.ts");

let seq = 0;
function makeUser(plan = "pro") {
  seq += 1;
  return db.createUser(`p0c-${seq}@example.com`, "hash", plan);
}
function connect(
  userId: number,
  channel: "facebook_page" | "instagram" | "google_business" = "facebook_page",
  grantId = `grant-${++seq}`,
  token = "page-token",
) {
  const pending = db.upsertConnectedAccount(userId, {
    provider: channel === "google_business" ? "google" : "meta",
    channel,
    externalId: `ext-${seq}-${channel}`,
    displayName: channel,
    tokenEncrypted: pub.encryptToken(token),
    tokenFp: pub.tokenFingerprint(token),
    grantId,
    scopes: "",
    selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  db.confirmChannelSelection(userId, grantId, [pending.id]);
  return db.listConnectedAccounts(userId).find((a) => a.id === pending.id)!;
}
function makeJob(
  userId: number,
  accountId: number,
  channel: "facebook_page" | "instagram" | "google_business" = "facebook_page",
  scheduledAt = "",
) {
  const job = db.createPublishJob(userId, {
    contentItemId: null,
    accountId,
    channel,
    body: "Fresh set today",
    mediaUrl: channel === "instagram" ? "https://example.com/nails.jpg" : "",
    scheduledAt,
    status: "approved",
  });
  return job;
}
function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ---------------- Publishing: lease / fencing / CAS ----------------

test("claim CAS: due + attempts cap + single winner, attempts atomic", () => {
  const user = makeUser();
  const account = connect(user.id);
  const future = makeJob(user.id, account.id, "facebook_page",
    new Date(Date.now() + 3600_000).toISOString());
  const now = new Date().toISOString();
  assert.equal(
    db.claimPublishJob(future.id, "lease-1", now, now, pub.MAX_PUBLISH_ATTEMPTS),
    null,
  );
  const job = makeJob(user.id, account.id);
  const claimed = db.claimPublishJob(
    job.id, "lease-a", new Date(Date.now() + 60_000).toISOString(), now,
    pub.MAX_PUBLISH_ATTEMPTS,
  );
  assert.equal(claimed?.status, "publishing");
  assert.equal(claimed?.attempts, 1);
  assert.equal(claimed?.publishPhase, "claimed");
  // Second runner loses.
  assert.equal(
    db.claimPublishJob(job.id, "lease-b", now, now, pub.MAX_PUBLISH_ATTEMPTS),
    null,
  );
  // Attempts cap is part of the CAS.
  const capped = makeJob(user.id, account.id);
  db.updatePublishJob(capped.id, { attempts: pub.MAX_PUBLISH_ATTEMPTS });
  assert.equal(
    db.claimPublishJob(capped.id, "lease-c", now, now, pub.MAX_PUBLISH_ATTEMPTS),
    null,
  );
});

test("fencing: reclaimed lease holder cannot write or heartbeat", () => {
  const user = makeUser();
  const account = connect(user.id);
  const job = makeJob(user.id, account.id);
  const past = new Date(Date.now() - 60_000).toISOString();
  const claimed = db.claimPublishJob(
    job.id, "lease-dead", past, new Date().toISOString(),
    pub.MAX_PUBLISH_ATTEMPTS,
  );
  assert.ok(claimed);
  // Live lease is not reclaimed; expired lease is, and clears the token.
  assert.equal(db.reclaimStuckPublishJobs(new Date(Date.now() - 120_000).toISOString()), 0);
  assert.equal(db.reclaimStuckPublishJobs(new Date().toISOString()), 1);
  const after = db.getPublishJob(user.id, job.id)!;
  assert.equal(after.status, "uncertain");
  assert.equal(after.leaseExpiresAt, "");
  assert.equal(
    db.updatePublishJobWithLease(job.id, "lease-dead", { status: "published" }),
    false,
  );
  assert.equal(db.heartbeatPublishJob(job.id, "lease-dead", past), false);
  assert.equal(db.getPublishJob(user.id, job.id)?.status, "uncertain");
});

test("approve/cancel CAS: publishing cannot cancel, cancelled cannot approve", async () => {
  const user = makeUser();
  const account = connect(user.id);
  const job = makeJob(user.id, account.id, "facebook_page",
    new Date(Date.now() + 3600_000).toISOString());
  assert.equal(svc.cancelPublishJob(user.id, job.id), true);
  assert.equal(svc.cancelPublishJob(user.id, job.id), false);
  const approved = await svc.approvePublishJob(user.id, job.id);
  assert.equal(approved?.status, "cancelled");

  const live = makeJob(user.id, account.id);
  db.claimPublishJob(live.id, "lease-x",
    new Date(Date.now() + 60_000).toISOString(), new Date().toISOString(),
    pub.MAX_PUBLISH_ATTEMPTS);
  assert.equal(svc.cancelPublishJob(user.id, live.id), false);
  assert.equal(db.getPublishJob(user.id, live.id)?.status, "publishing");
});

test("PublishError stage/outcome classification", () => {
  assert.equal(new pub.PublishError("network", "x", "container").outcome, "rejected");
  assert.equal(new pub.PublishError("network", "x", "poll").outcome, "rejected");
  assert.equal(new pub.PublishError("network", "x", "publish").outcome, "uncertain");
  assert.equal(new pub.PublishError("provider_error", "x", "publish").outcome, "uncertain");
  assert.equal(new pub.PublishError("rate_limited", "x", "publish").outcome, "retryable");
  assert.equal(new pub.PublishError("container_pending", "x", "poll").outcome, "retryable");
  assert.equal(new pub.PublishError("auth_expired", "x", "publish").outcome, "rejected");
  assert.equal(new pub.PublishError("container_error", "x", "poll").outcome, "rejected");
});

// ---------------- Publishing: runner fault injection ----------------

test("runner: FB success commits under lease; network uncertain; 429 retries; 401 fails", async () => {
  const user = makeUser();
  const account = connect(user.id);

  const ok = makeJob(user.id, account.id);
  await svc.runPublishJob(user.id, ok, (async () => json({ id: "post-1" })) as never);
  assert.equal(db.getPublishJob(user.id, ok.id)?.status, "published");
  assert.equal(db.getPublishJob(user.id, ok.id)?.publishPhase, "done");
  assert.equal(db.getPublishJob(user.id, ok.id)?.attempts, 1);

  const lost = makeJob(user.id, account.id);
  await svc.runPublishJob(user.id, lost, (async () => {
    throw new Error("socket hang up");
  }) as never);
  const lostAfter = db.getPublishJob(user.id, lost.id)!;
  assert.equal(lostAfter.status, "uncertain");
  assert.equal(lostAfter.publishPhase, "publish_requested");
  assert.equal(db.listDuePublishJobs(new Date().toISOString())
    .some((j) => j.id === lost.id), false);

  const limited = makeJob(user.id, account.id);
  await svc.runPublishJob(user.id, limited, (async () => json({}, 429)) as never);
  const limitedAfter = db.getPublishJob(user.id, limited.id)!;
  assert.equal(limitedAfter.status, "approved");
  assert.ok(new Date(limitedAfter.scheduledAt).getTime() > Date.now());

  const auth = makeJob(user.id, account.id);
  await svc.runPublishJob(user.id, auth, (async () => json({}, 401)) as never);
  assert.equal(db.getPublishJob(user.id, auth.id)?.status, "failed");
});

test("IG resume container_created: polls same container, never creates a second", async () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");
  const job = makeJob(user.id, account.id, "instagram");
  db.updatePublishJob(job.id, {
    providerCreationId: "container-9",
    publishPhase: "container_created",
  });
  const paths: string[] = [];
  const fetchFn = (async (url: string) => {
    paths.push(String(url));
    if (String(url).includes("status_code")) return json({ status_code: "FINISHED" });
    return json({ id: "ig-post-9" });
  }) as never;
  await svc.runPublishJob(user.id, db.getPublishJob(user.id, job.id)!, fetchFn, 1);
  assert.equal(db.getPublishJob(user.id, job.id)?.status, "published");
  assert.equal(paths.some((p) => /\/media$/.test(p)), false);
  assert.equal(paths.some((p) => p.includes("media_publish")), true);
});

test("IG publish_requested: PUBLISHED reconciles, other states stay uncertain, no blind media_publish", async () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");

  const done = makeJob(user.id, account.id, "instagram");
  db.updatePublishJob(done.id, {
    providerCreationId: "container-done",
    publishPhase: "publish_requested",
  });
  let publishCalls = 0;
  await svc.runPublishJob(user.id, db.getPublishJob(user.id, done.id)!, (async (url: string) => {
    if (String(url).includes("media_publish")) publishCalls += 1;
    return json({ status_code: "PUBLISHED" });
  }) as never, 1);
  assert.equal(db.getPublishJob(user.id, done.id)?.status, "published");
  assert.equal(publishCalls, 0);

  const unknown = makeJob(user.id, account.id, "instagram");
  db.updatePublishJob(unknown.id, {
    providerCreationId: "container-unknown",
    publishPhase: "publish_requested",
  });
  await svc.runPublishJob(user.id, db.getPublishJob(user.id, unknown.id)!, (async (url: string) => {
    if (String(url).includes("media_publish")) publishCalls += 1;
    return json({ status_code: "FINISHED" });
  }) as never, 1);
  assert.equal(db.getPublishJob(user.id, unknown.id)?.status, "uncertain");
  assert.equal(publishCalls, 0);
});

test("IG missing status_code is not FINISHED; container persists for retry", async () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");
  const job = makeJob(user.id, account.id, "instagram");
  let publishCalls = 0;
  await svc.runPublishJob(user.id, job, (async (url: string) => {
    if (String(url).includes("media_publish")) { publishCalls += 1; return json({ id: "x" }); }
    if (String(url).includes("status_code")) return json({});
    return json({ id: "container-pending" });
  }) as never, 1);
  const after = db.getPublishJob(user.id, job.id)!;
  assert.equal(publishCalls, 0);
  assert.equal(after.status, "approved"); // retryable, resuming container
  assert.equal(after.providerCreationId, "container-pending");
  assert.equal(after.publishPhase, "container_created");
});

test("IG container ERROR fails and clears the dead container", async () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");
  const job = makeJob(user.id, account.id, "instagram");
  await svc.runPublishJob(user.id, job, (async (url: string) => {
    if (String(url).includes("status_code")) return json({ status_code: "ERROR" });
    return json({ id: "container-bad" });
  }) as never, 1);
  const after = db.getPublishJob(user.id, job.id)!;
  assert.equal(after.status, "failed");
  assert.equal(after.providerCreationId, "");
  assert.equal(after.publishPhase, "");
});

test("IG media_publish response lost -> uncertain; owner retry reconciles without re-posting", async () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");
  const job = makeJob(user.id, account.id, "instagram");
  let publishCalls = 0;
  await svc.runPublishJob(user.id, job, (async (url: string) => {
    if (String(url).includes("media_publish")) {
      publishCalls += 1;
      throw new Error("response lost");
    }
    if (String(url).includes("status_code")) return json({ status_code: "FINISHED" });
    return json({ id: "container-lost" });
  }) as never, 1);
  let after = db.getPublishJob(user.id, job.id)!;
  assert.equal(after.status, "uncertain");
  assert.equal(after.publishPhase, "publish_requested");
  assert.equal(after.providerCreationId, "container-lost");
  assert.equal(publishCalls, 1);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string) => {
    if (String(url).includes("media_publish")) publishCalls += 1;
    return json({ status_code: "PUBLISHED" });
  }) as never;
  try {
    await svc.approvePublishJob(user.id, job.id);
  } finally {
    globalThis.fetch = originalFetch;
  }
  after = db.getPublishJob(user.id, job.id)!;
  assert.equal(after.status, "published");
  assert.equal(publishCalls, 1); // never called media_publish again
});

test("batch isolation: one failing job does not starve the next", async () => {
  const user = makeUser();
  const account = connect(user.id);
  const bad = makeJob(user.id, account.id);
  const good = makeJob(user.id, account.id);
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    if (calls === 1) throw new Error("boom");
    return json({ id: "post-good" });
  }) as never;
  try {
    await svc.processDuePublishJobs(user.id);
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(db.getPublishJob(user.id, bad.id)?.status, "uncertain");
  assert.equal(db.getPublishJob(user.id, good.id)?.status, "published");
});

test("media of uncertain jobs is protected from cleanup and reuse", () => {
  const user = makeUser();
  const account = connect(user.id, "instagram");
  db.createPublishMedia(user.id, "media-uncertain", "image/jpeg", Buffer.from("x"));
  const job = db.createPublishJob(user.id, {
    contentItemId: null, accountId: account.id, channel: "instagram",
    body: "hi", mediaUrl: "", scheduledAt: "", mediaId: "media-uncertain",
    status: "approved",
  });
  db.updatePublishJob(job.id, { status: "uncertain" });
  const future = new Date(Date.now() + 30 * 24 * 3600_000).toISOString();
  assert.equal(db.cleanupExpiredPublishMedia(future), 0);
  assert.equal(
    db.listAvailablePublishMedia(user.id, new Date().toISOString())
      .some((m) => m.id === "media-uncertain"),
    false,
  );
});

test("disconnect guards: publishing check + automation prune", () => {
  const user = makeUser();
  const account = connect(user.id);
  const other = connect(user.id, "instagram");
  db.setAutomationRule(user.id, {
    enabled: false, autoApprove: false, hour: 10, confirmLeadHours: 2,
    timeZone: "", consentAt: "", defaultAccountIds: [account.id, other.id],
  });
  const job = makeJob(user.id, account.id);
  assert.equal(db.hasPublishingJobForAccounts(user.id, [account.id]), false);
  db.claimPublishJob(job.id, "lease-g",
    new Date(Date.now() + 60_000).toISOString(), new Date().toISOString(),
    pub.MAX_PUBLISH_ATTEMPTS);
  assert.equal(db.hasPublishingJobForAccounts(user.id, [account.id]), true);
  db.pruneAutomationAccountIds(user.id, [account.id]);
  assert.deepEqual(db.getAutomationRule(user.id).defaultAccountIds, [other.id]);
});

// ---------------- OAuth selection / grant / revoke ----------------

test("pending selection: only chosen channels connect, unchosen deleted", () => {
  const user = makeUser();
  const grantId = "grant-select";
  const mk = (channel: "facebook_page" | "instagram", ext: string) =>
    db.upsertConnectedAccount(user.id, {
      provider: "meta", channel, externalId: ext, displayName: ext,
      tokenEncrypted: pub.encryptToken("tok"),
      tokenFp: pub.tokenFingerprint("tok"), grantId, scopes: "",
      selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    });
  const fb = mk("facebook_page", "page-sel");
  const ig = mk("instagram", "ig-sel");
  assert.equal(fb.status, "pending_selection");
  assert.equal(ig.status, "pending_selection");
  const chosen = db.confirmChannelSelection(user.id, grantId, [ig.id]);
  assert.deepEqual(chosen, [ig.id]);
  const accounts = db.listConnectedAccounts(user.id);
  assert.equal(accounts.length, 1);
  assert.equal(accounts[0].channel, "instagram");
  assert.equal(accounts[0].status, "connected");
});

test("cancel + expiry delete pending; reconnect keeps connected, pending stays pending", () => {
  const user = makeUser();
  const connected = connect(user.id);
  // Reconnect same channel: stays connected under the new grant.
  const again = db.upsertConnectedAccount(user.id, {
    provider: "meta", channel: connected.channel,
    externalId: connected.externalId, displayName: "renamed",
    tokenEncrypted: pub.encryptToken("tok2"),
    tokenFp: pub.tokenFingerprint("tok2"), grantId: "grant-new", scopes: "",
    selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  assert.equal(again.status, "connected");
  assert.equal(again.grantId, "grant-new");

  const pending = db.upsertConnectedAccount(user.id, {
    provider: "meta", channel: "instagram", externalId: "ig-cancel",
    displayName: "ig", tokenEncrypted: pub.encryptToken("tok"),
    tokenFp: pub.tokenFingerprint("tok"), grantId: "grant-cancel", scopes: "",
    selectionExpiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  });
  assert.equal(pending.status, "pending_selection");
  assert.equal(db.cancelChannelSelection(user.id, "grant-cancel"), 1);
  assert.equal(db.listGrantAccounts(user.id, "grant-cancel").length, 0);

  db.upsertConnectedAccount(user.id, {
    provider: "meta", channel: "instagram", externalId: "ig-expired",
    displayName: "ig", tokenEncrypted: pub.encryptToken("tok"),
    tokenFp: pub.tokenFingerprint("tok"), grantId: "grant-expired", scopes: "",
    selectionExpiresAt: new Date(Date.now() - 1000).toISOString(),
  });
  assert.equal(
    db.listConnectedAccounts(user.id).some((a) => a.externalId === "ig-expired"),
    false,
  );
});

test("grant grouping + token fingerprint siblings across different ciphertexts", () => {
  const user = makeUser();
  const grantId = "grant-shared";
  const fb = connect(user.id, "facebook_page", grantId, "shared-token");
  const ig = connect(user.id, "instagram", grantId, "shared-token");
  const other = connect(user.id, "google_business", "grant-other", "other-token");
  assert.deepEqual(
    db.listGrantAccounts(user.id, grantId).map((a) => a.id).sort(),
    [fb.id, ig.id].sort(),
  );
  // Same token, different AES IVs: fingerprint still groups them.
  assert.deepEqual(
    db.listAccountIdsSharingToken(user.id, fb.id).sort(),
    [fb.id, ig.id].sort(),
  );
  assert.deepEqual(db.listAccountIdsSharingToken(user.id, other.id), [other.id]);
  assert.notEqual(pub.tokenFingerprint("a"), pub.tokenFingerprint("b"));
});

test("revoke checks res.ok", async () => {
  assert.equal(
    await pub.revokeProviderToken("meta", "t", (async () => json({}, 200)) as never),
    true,
  );
  assert.equal(
    await pub.revokeProviderToken("meta", "t", (async () => json({}, 400)) as never),
    false,
  );
  assert.equal(
    await pub.revokeProviderToken("google", "refresh:t", (async () => {
      throw new Error("down");
    }) as never),
    false,
  );
});

// ---------------- Consent ledger / customer consent ----------------

test("consent ledger domains are separate and append-only", () => {
  const user = makeUser();
  db.recordConsentEvent({ userId: user.id, domain: "owner_connect", action: "granted", source: "oauth" });
  assert.equal(db.latestConsentAction(user.id, "owner_connect"), "granted");
  assert.equal(db.latestConsentAction(user.id, "owner_autonomous"), "");
  assert.equal(db.latestConsentAction(user.id, "owner_scheduled"), "");
  db.recordConsentEvent({ userId: user.id, domain: "owner_autonomous", action: "granted" });
  db.recordConsentEvent({ userId: user.id, domain: "owner_autonomous", action: "revoked" });
  assert.equal(db.latestConsentAction(user.id, "owner_autonomous"), "revoked");
  assert.equal(db.listConsentEvents(user.id, "owner_autonomous").length, 2);
  assert.equal(db.latestConsentAction(user.id, "owner_connect"), "granted");
});

test("customer consent: new channel recorded even when other confirmed; timestamps per channel", () => {
  const user = makeUser();
  db.getOrCreateJoinOffer(user.id);
  const first = db.recordConsentSignup({
    salonUserId: user.id, name: "Anna", phone: "", email: "anna2@example.com",
    discountPercent: 15, source: "qr", doubleOptIn: false, emailConsent: true,
  });
  assert.equal(first.status, "pending"); // typing an email never confirms it
  assert.ok(db.confirmConsentByToken(first.confirmToken));
  const client1 = db.listClients(user.id)[0];
  assert.equal(client1.consentEmail, "confirmed");
  assert.ok(client1.consentEmailAt);
  assert.equal(client1.consentSmsAt, "");

  // Same person adds SMS later: must not early-return as "already".
  const second = db.recordConsentSignup({
    salonUserId: user.id, name: "Anna", phone: "+15552345678",
    email: "anna2@example.com", discountPercent: 15, source: "qr",
    doubleOptIn: false, smsConsent: true, emailConsent: true,
  });
  assert.notEqual(second.status, "already");
  const client2 = db.listClients(user.id)[0];
  assert.equal(client2.consentSms, "pending");
  assert.ok(client2.consentSmsAt);
  assert.equal(db.listClients(user.id).length, 1);
  const domains = db.listConsentEvents(user.id).map((e) => e.domain).sort();
  assert.deepEqual(domains, ["customer_email", "customer_email", "customer_sms"]);

  // Identical repeat: already, no duplicate ledger events.
  const third = db.recordConsentSignup({
    salonUserId: user.id, name: "Anna", phone: "+15552345678",
    email: "anna2@example.com", discountPercent: 15, source: "qr",
    doubleOptIn: false, smsConsent: true, emailConsent: true,
  });
  assert.equal(third.status, "already");
  assert.equal(db.listConsentEvents(user.id).length, 3);
});

test("unsubscribe per channel via hashed token; other channel untouched", () => {
  const user = makeUser();
  const signup = db.recordConsentSignup({
    salonUserId: user.id, name: "Bea", phone: "+15559876543",
    email: "bea@example.com", discountPercent: 15, source: "qr",
    doubleOptIn: false, smsConsent: true, emailConsent: true,
  });
  // Hash stored, not only plaintext.
  const row = db.getDb()
    .prepare("SELECT unsubscribe_token, unsubscribe_token_hash FROM clients WHERE id = ?")
    .get(signup.clientId) as { unsubscribe_token: string; unsubscribe_token_hash: string };
  assert.equal(row.unsubscribe_token, "");
  assert.match(row.unsubscribe_token_hash, /^[0-9a-f]{64}$/);

  assert.equal(db.unsubscribeByToken(signup.unsubscribeToken, "email"), true);
  let client = db.listClients(user.id)[0];
  assert.equal(client.consentEmail, "opted_out");
  assert.equal(client.consentSms, "pending"); // untouched
  assert.equal(client.consentStatus, "pending");
  assert.equal(
    db.listConsentEvents(user.id, "customer_email")[0].action, "revoked",
  );
  assert.equal(
    db.listConsentEvents(user.id, "customer_sms").some((e) => e.action === "revoked"),
    false,
  );

  assert.equal(db.unsubscribeByToken(signup.unsubscribeToken, "sms"), true);
  client = db.listClients(user.id)[0];
  assert.equal(client.consentStatus, "opted_out");
  assert.equal(db.unsubscribeByToken("wrong-token", "all"), false);
});

test("double opt-in confirm is CAS single-use and ledgered", () => {
  const user = makeUser();
  const signup = db.recordConsentSignup({
    salonUserId: user.id, name: "Cam", phone: "", email: "cam@example.com",
    discountPercent: 15, source: "post", doubleOptIn: true, emailConsent: true,
  });
  assert.equal(signup.status, "pending");
  assert.ok(db.confirmConsentByToken(signup.confirmToken));
  assert.equal(db.confirmConsentByToken(signup.confirmToken), null);
  const events = db.listConsentEvents(user.id, "customer_email");
  assert.equal(events[0].action, "confirmed");
  assert.ok(db.listClients(user.id)[0].consentEmailAt);
});

// ---------------- Stripe reservations / signature / outcomes ----------------

test("checkout reservation: one active per user, expiry frees the slot", () => {
  const user = makeUser();
  const future = new Date(Date.now() + 30 * 60_000).toISOString();
  const first = db.claimCheckoutReservation({
    id: "res-a", userId: user.id, plan: "starter", priceId: "price_starter",
    trialDays: 14, expiresAt: future,
  });
  assert.equal(first.conflict, false);
  const second = db.claimCheckoutReservation({
    id: "res-b", userId: user.id, plan: "pro", priceId: "price_pro",
    trialDays: 0, expiresAt: future,
  });
  assert.equal(second.conflict, true);
  assert.equal(second.reservation.id, "res-a");

  assert.equal(db.attachCheckoutSession("res-a", "cus_1", "cs_1", future), true);
  assert.equal(db.getCheckoutReservationBySession("cs_1")?.id, "res-a");
  assert.equal(db.expireCheckoutReservationBySession("cs_1"), true);
  const third = db.claimCheckoutReservation({
    id: "res-c", userId: user.id, plan: "pro", priceId: "price_pro",
    trialDays: 0, expiresAt: future,
  });
  assert.equal(third.conflict, false);

  // Past-expiry active reservation is released on next claim.
  const user2 = makeUser();
  db.claimCheckoutReservation({
    id: "res-old", userId: user2.id, plan: "starter",
    priceId: "price_starter", trialDays: 0,
    expiresAt: new Date(Date.now() - 1000).toISOString(),
  });
  const fresh = db.claimCheckoutReservation({
    id: "res-new", userId: user2.id, plan: "starter",
    priceId: "price_starter", trialDays: 0, expiresAt: future,
  });
  assert.equal(fresh.conflict, false);
  assert.equal(db.getCheckoutReservation("res-old")?.status, "expired");
});

test("setStripeCustomer CAS keeps the first customer", () => {
  const user = makeUser();
  assert.equal(db.setStripeCustomer(user.id, "cus_first"), true);
  assert.equal(db.setStripeCustomer(user.id, "cus_second"), false);
  assert.equal(db.getBillingInfo(user.id)?.stripeCustomerId, "cus_first");
});

test("webhook signature: any v1 may match (secret rotation)", () => {
  const payload = JSON.stringify({ id: "evt_1" });
  const t = Math.floor(Date.now() / 1000);
  const good = createHmac("sha256", "whsec_dummy")
    .update(`${t}.${payload}`).digest("hex");
  assert.equal(
    stripe.verifyStripeSignature(payload, `t=${t},v1=${"0".repeat(64)},v1=${good}`),
    true,
  );
  assert.equal(
    stripe.verifyStripeSignature(payload, `t=${t},v1=${good},v1=${"0".repeat(64)}`),
    true,
  );
  assert.equal(
    stripe.verifyStripeSignature(payload, `t=${t},v1=${"0".repeat(64)},v1=${"1".repeat(64)}`),
    false,
  );
});

test("checkout session create: idempotency=reservation, expires_at, outcome classes", async () => {
  const seen: { key: string; body: string }[] = [];
  const okFetch = (async (_url: string, init: RequestInit) => {
    seen.push({
      key: String((init.headers as Record<string, string>)["Idempotency-Key"]),
      body: String(init.body),
    });
    return json({ id: "cs_9", url: "https://checkout.example/cs_9", expires_at: 1893456000 });
  }) as never;
  const result = await stripe.createCheckoutSession({
    customerId: "cus_1", priceId: "price_starter", userId: 7,
    plan: "starter", successUrl: "https://x/ok", cancelUrl: "https://x/no",
    trialPeriodDays: 14, reservationId: "res-xyz", expiresAt: 1893456000,
  }, okFetch);
  assert.equal(result.outcome, "ok");
  assert.equal(result.sessionId, "cs_9");
  assert.equal(seen[0].key, "checkout-res-xyz");
  assert.match(seen[0].body, /expires_at=1893456000/);
  assert.match(seen[0].body, /metadata%5Breservation_id%5D=res-xyz/);

  const input = {
    customerId: "cus_1", priceId: "price_starter", userId: 7,
    plan: "starter", successUrl: "https://x/ok", cancelUrl: "https://x/no",
    trialPeriodDays: 0, reservationId: "res-xyz", expiresAt: 1893456000,
  };
  assert.equal(
    (await stripe.createCheckoutSession(input, (async () => json({}, 400)) as never)).outcome,
    "rejected",
  );
  assert.equal(
    (await stripe.createCheckoutSession(input, (async () => json({}, 500)) as never)).outcome,
    "uncertain",
  );
  assert.equal(
    (await stripe.createCheckoutSession(input, (async () => {
      throw new Error("timeout");
    }) as never)).outcome,
    "uncertain",
  );
});

test("customer creation idempotency is deterministic per reservation", async () => {
  const keys: string[] = [];
  const fetchFn = (async (_url: string, init: RequestInit) => {
    keys.push(String((init.headers as Record<string, string>)["Idempotency-Key"]));
    return json({ id: "cus_det" });
  }) as never;
  const a = await stripe.createStripeCustomer("a@example.com", 7, "res-1", fetchFn);
  const b = await stripe.createStripeCustomer("a@example.com", 7, "res-1", fetchFn);
  assert.equal(a.customerId, "cus_det");
  assert.equal(b.customerId, "cus_det");
  assert.deepEqual(keys, ["customer-res-1", "customer-res-1"]);
});

test("expire checkout session: ok/already-gone true, uncertain false", async () => {
  assert.equal(await stripe.expireCheckoutSession("cs_1", (async () => json({})) as never), true);
  assert.equal(await stripe.expireCheckoutSession("cs_1", (async () => json({}, 400)) as never), true);
  assert.equal(
    await stripe.expireCheckoutSession("cs_1", (async () => {
      throw new Error("down");
    }) as never),
    false,
  );
  assert.equal(await stripe.expireCheckoutSession("", (async () => json({})) as never), true);
});

// ---------------- Stripe webhook identity (route integration) ----------------

const webhook = await import("../src/lib/billingWebhook.ts");
let evtSeq = 0;
async function deliver(event: Record<string, unknown>) {
  evtSeq += 1;
  const payload = JSON.stringify({
    id: `evt_p0c_${evtSeq}`,
    created: Math.floor(Date.now() / 1000),
    ...event,
  });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac("sha256", "whsec_dummy")
    .update(`${t}.${payload}`).digest("hex");
  return webhook.handleStripeWebhook(new Request("https://x/api/billing/webhook", {
    method: "POST",
    headers: { "stripe-signature": `t=${t},v1=${sig}` },
    body: payload,
  }));
}
function reserve(userId: number, plan = "starter") {
  const id = `res-wh-${++seq}`;
  const future = new Date(Date.now() + 30 * 60_000).toISOString();
  const { reservation, conflict } = db.claimCheckoutReservation({
    id, userId, plan, priceId: `price_${plan}`, trialDays: 14,
    expiresAt: future,
  });
  assert.equal(conflict, false);
  return reservation;
}

test("webhook checkout: reservation identity, plan from reservation, dedup atomic", async () => {
  const user = makeUser();
  const reservation = reserve(user.id, "starter");
  db.attachCheckoutSession(reservation.id, "cus_wh", "cs_wh",
    new Date(Date.now() + 30 * 60_000).toISOString());
  const event = {
    type: "checkout.session.completed",
    data: { object: {
      id: "cs_wh", mode: "subscription", payment_status: "paid",
      customer: "cus_wh", subscription: "sub_wh",
      client_reference_id: String(user.id),
      // Metadata lies about the plan; reservation wins.
      metadata: { user_id: String(user.id), plan: "pro", reservation_id: reservation.id },
    } },
  };
  const first = await deliver(event);
  assert.equal(first.body.outcome, "applied");
  assert.equal(db.getBillingInfo(user.id)?.plan, "starter");
  assert.equal(db.getBillingInfo(user.id)?.stripeSubscriptionId, "sub_wh");
  assert.equal(db.getCheckoutReservation(reservation.id)?.status, "completed");
  assert.ok(db.hasUsedTrial(user.id, user.email));

  // Redelivery of a fresh event id for the same session cannot re-apply
  // a different subscription over the current one via a stale reservation.
  const replay = await deliver({
    type: "checkout.session.completed",
    data: { object: {
      id: "cs_wh", mode: "subscription", payment_status: "paid",
      customer: "cus_wh", subscription: "sub_other",
      client_reference_id: String(user.id),
      metadata: { user_id: String(user.id), plan: "pro", reservation_id: reservation.id },
    } },
  });
  assert.equal(replay.body.outcome, "stale_reservation");
  assert.equal(db.getBillingInfo(user.id)?.stripeSubscriptionId, "sub_wh");
  assert.equal(db.getBillingInfo(user.id)?.plan, "starter");
});

test("webhook checkout rejects: no reservation, wrong mode, empty subscription, session mismatch", async () => {
  const user = makeUser("free");
  const base = {
    id: "cs_nope", mode: "subscription", payment_status: "paid",
    customer: "cus_x", subscription: "sub_x",
    client_reference_id: String(user.id),
    metadata: { user_id: String(user.id), plan: "pro" },
  };
  let r = await deliver({ type: "checkout.session.completed", data: { object: base } });
  assert.equal(r.body.outcome, "identity");
  r = await deliver({
    type: "checkout.session.completed",
    data: { object: { ...base, mode: "payment" } },
  });
  assert.equal(r.body.outcome, "identity");
  r = await deliver({
    type: "checkout.session.completed",
    data: { object: { ...base, subscription: "" } },
  });
  assert.equal(r.body.outcome, "identity");
  r = await deliver({
    type: "checkout.session.completed",
    data: { object: { ...base, customer: "" } },
  });
  assert.equal(r.body.outcome, "identity");
  assert.equal(db.getBillingInfo(user.id)?.plan, "free");

  const reservation = reserve(user.id);
  db.attachCheckoutSession(reservation.id, "cus_y", "cs_real",
    new Date(Date.now() + 30 * 60_000).toISOString());
  r = await deliver({
    type: "checkout.session.completed",
    data: { object: {
      ...base, id: "cs_forged", customer: "cus_y",
      metadata: { user_id: String(user.id), plan: "starter", reservation_id: reservation.id },
    } },
  });
  assert.equal(r.body.outcome, "identity");
  assert.equal(db.getBillingInfo(user.id)?.plan, "free");
});

test("webhook subscription: only current sub changes plan; unknown price keeps plan; metadata never identifies", async () => {
  const user = makeUser();
  db.applySubscription(user.id, "pro", "cus_cur", "sub_current");
  const subEvent = (object: Record<string, unknown>, type = "customer.subscription.updated") =>
    deliver({ type, data: { object } });
  const items = (price: string) => ({ data: [{ price: { id: price } }] });

  // Old subscription deleted: current plan untouched.
  let r = await subEvent(
    { id: "sub_old", customer: "cus_cur", status: "canceled", items: items("price_pro") },
    "customer.subscription.deleted",
  );
  assert.equal(r.body.outcome, "stale_subscription");
  assert.equal(db.getBillingInfo(user.id)?.plan, "pro");

  // Unknown price on the current active sub: keep plan, do not downgrade.
  r = await subEvent({
    id: "sub_current", customer: "cus_cur", status: "active",
    items: items("price_someone_elses_product"),
  });
  assert.equal(r.body.outcome, "unknown_price");
  assert.equal(db.getBillingInfo(user.id)?.plan, "pro");

  // Known price downgrade applies.
  r = await subEvent({
    id: "sub_current", customer: "cus_cur", status: "active",
    items: items("price_starter"),
  });
  assert.equal(r.body.outcome, "applied");
  assert.equal(db.getBillingInfo(user.id)?.plan, "starter");

  // Metadata-only identity: unknown customer/sub changes nothing.
  r = await subEvent({
    id: "sub_ghost", customer: "cus_ghost", status: "active",
    items: items("price_pro"), metadata: { user_id: String(user.id) },
  });
  assert.equal(r.body.outcome, "identity");
  assert.equal(db.getBillingInfo(user.id)?.plan, "starter");

  // Empty identifiers rejected.
  r = await subEvent({ id: "", customer: "", status: "active", items: items("price_pro") });
  assert.equal(r.body.outcome, "identity");

  // Current subscription deleted: downgrade to free.
  r = await subEvent(
    { id: "sub_current", customer: "cus_cur", status: "canceled", items: items("price_starter") },
    "customer.subscription.deleted",
  );
  assert.equal(r.body.outcome, "applied");
  assert.equal(db.getBillingInfo(user.id)?.plan, "free");
  assert.equal(db.getBillingInfo(user.id)?.stripeSubscriptionId, "");
});

test("webhook checkout.session.expired frees the reservation slot", async () => {
  const user = makeUser();
  const reservation = reserve(user.id);
  db.attachCheckoutSession(reservation.id, "cus_exp", "cs_exp",
    new Date(Date.now() + 30 * 60_000).toISOString());
  const r = await deliver({
    type: "checkout.session.expired",
    data: { object: { id: "cs_exp" } },
  });
  assert.equal(r.body.outcome, "expired");
  assert.equal(db.getCheckoutReservation(reservation.id)?.status, "expired");
  assert.equal(db.getActiveCheckoutReservation(user.id), null);
});

test("guest conversion is single-winner and revokes guest sessions", () => {
  const guest = db.createUser(`guest-${++seq}@example.com`, "hash", "demo", true);
  db.saveSession("guest-session-hash", guest.id, new Date(Date.now() + 3600_000).toISOString());
  const converted = db.convertGuestUser(guest.id, `real-${seq}@example.com`, "newhash");
  assert.equal(converted?.isGuest, false);
  assert.equal(db.convertGuestUser(guest.id, `other-${seq}@example.com`, "hash2"), null);
  const sessions = db.getDb().prepare("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?")
    .get(guest.id) as { n: number };
  assert.equal(Number(sessions.n), 0);
});

test("approving one job does not grant automation consent", async () => {
  const user = makeUser();
  const account = connect(user.id);
  const job = db.createPublishJob(user.id, {
    contentItemId: null, accountId: account.id, channel: "facebook_page",
    body: "Scheduled set", mediaUrl: "",
    scheduledAt: new Date(Date.now() + 3600_000).toISOString(),
    status: "pending_approval",
  });
  await svc.approvePublishJob(user.id, job.id);
  assert.equal(db.latestConsentAction(user.id, "owner_scheduled"), "");
  assert.equal(db.latestConsentAction(user.id, "owner_autonomous"), "");
});

test("shared publish media survives until no live job references it", () => {
  const user = makeUser();
  const account = connect(user.id);
  db.createPublishMedia(user.id, `media-shared-${seq}`, "image/jpeg", Buffer.from("x"));
  const mediaId = `media-shared-${seq}`;
  const mk = () => db.createPublishJob(user.id, {
    contentItemId: null, accountId: account.id, channel: "facebook_page",
    body: "Same photo", mediaUrl: "", mediaId, scheduledAt: "",
    status: "pending_approval",
  });
  mk(); mk();
  db.deletePublishMedia(mediaId);
  assert.ok(db.getPublishMedia(mediaId));
  db.cancelPublishJobsForAccounts(user.id, [account.id]);
  db.deletePublishMedia(mediaId);
  assert.equal(db.getPublishMedia(mediaId), null);
});

test("webhook past_due grace expires; refund and dispute downgrade", async () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const subEvent = (customer: string, sub: string, status: string, created: number) => ({
    type: "customer.subscription.updated",
    created,
    data: { object: {
      id: sub, customer, status,
      items: { data: [{ price: { id: "price_starter" } }] },
    } },
  });

  const pastDue = makeUser();
  db.applySubscription(pastDue.id, "starter", "cus_pd", "sub_pd");
  await deliver(subEvent("cus_pd", "sub_pd", "past_due", nowSec));
  assert.equal(db.getBillingInfo(pastDue.id)?.plan, "starter");
  await deliver(subEvent("cus_pd", "sub_pd", "past_due", nowSec + 8 * 24 * 3600));
  assert.equal(db.getBillingInfo(pastDue.id)?.plan, "free");

  const refunded = makeUser();
  db.applySubscription(refunded.id, "pro", "cus_rf", "sub_rf");
  await deliver({
    type: "charge.refunded",
    data: { object: { id: "ch_rf", customer: "cus_rf", amount: 1900, amount_refunded: 1900 } },
  });
  assert.equal(db.getBillingInfo(refunded.id)?.plan, "free");

  const disputed = makeUser();
  db.applySubscription(disputed.id, "pro", "cus_dp", "sub_dp");
  await deliver({
    type: "invoice.paid",
    data: { object: { id: "in_dp", customer: "cus_dp", charge: "ch_dp" } },
  });
  await deliver({
    type: "charge.dispute.created",
    data: { object: { id: "dp_1", charge: "ch_dp", amount: 1900 } },
  });
  assert.equal(db.getBillingInfo(disputed.id)?.plan, "free");
});
