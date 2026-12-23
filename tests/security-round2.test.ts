import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "nm-r2-")), "test.db");
const db = await import("../src/lib/db.ts");
const { readFormDataCapped } = await import("../src/lib/http.ts");

test("delete + recreate same inbox does not reset quota or referral", () => {
  const referrer = db.createUser("host2@salon.example", "hash", "free");
  const user = db.createUser("loop@gmail.com", "hash", "starter", false, referrer.id);
  const month = new Date().toISOString().slice(0, 7);
  db.insertContentBatchWithUsage(user.id, [{kind:"post",title:"t",platform:"Facebook",format:"post",dayLabel:"",hook:"h",body:"b",hashtags:[],visualIdea:"",cta:"",bestTime:"",tips:[],goal:"",channel:"Facebook",source:"ai"}], month, 99);
  assert.equal(db.referralBonus(referrer.id), 5);
  db.deleteUser(user.id);
  const again = db.createUser("l.o.o.p+again@googlemail.com", "hash", "starter", false, referrer.id);
  assert.equal(db.getUsage(again.id, month), 1);
  assert.equal(db.referralBonus(referrer.id), 0);
});

test("referral Sybil verified free accounts earn nothing until paid/active", () => {
  const host = db.createUser("sybil-host@salon.example", "hash", "free");
  for (let i=0;i<4;i++) db.createUser(`mule${i}@example.com`, "hash", "free", false, host.id);
  assert.equal(db.referralBonus(host.id), 0);
});

test("AI daily ledger persists in DB and caps", () => {
  assert.equal(db.claimAiDailyCall(2), true);
  assert.equal(db.claimAiDailyCall(2), true);
  assert.equal(db.claimAiDailyCall(2), false);
});

test("session cap keeps newest five", () => {
  const u = db.createUser("sessions@salon.example", "hash", "free");
  for (let i=0;i<7;i++) db.saveSession(`hash${i}`, u.id, new Date(Date.now()+86400000).toISOString());
  assert.equal(db.getUserBySession("hash0"), null);
  assert.ok(db.getUserBySession("hash6"));
});

test("multipart cap rejects chunked oversize before parse", async () => {
  const req = new Request("http://localhost/upload", {method:"POST", headers:{"content-type":"multipart/form-data; boundary=x"}, body: new Uint8Array(2000)});
  assert.equal(await readFormDataCapped(req, 1000), null);
});

test("uncertain publish job blocks queue-week duplicate", () => {
  const u = db.createUser("uncertain@salon.example", "hash", "free");
  const item = db.insertContent(u.id, {kind:"post",title:"t",platform:"Facebook",format:"post",dayLabel:"",hook:"h",body:"b",hashtags:[],visualIdea:"",cta:"",bestTime:"",tips:[],goal:"",channel:"Facebook",source:"ai"});
  const acct = db.upsertConnectedAccount(u.id,{provider:"meta",channel:"facebook_page",externalId:"ext-r2",displayName:"Page",tokenEncrypted:"x",tokenFp:"fp",grantId:"g-r2",scopes:"",selectionExpiresAt:new Date(Date.now()+3600000).toISOString()});
  const job = db.createPublishJob(u.id, {contentItemId: item.id, accountId: acct.id, channel:"facebook_page", body:"b", mediaUrl:"", scheduledAt:""});
  db.updatePublishJob(job.id, {status:"uncertain"});
  assert.equal(db.hasPublishJobFor(u.id, item.id, acct.id), true);
});
