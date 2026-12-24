import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "polisha-import-consent-")),
  "test.db",
);

const { previewClientImport, parseConsentValue } =
  await import("../src/lib/clientImport.ts");
const { buildClientsCsv, escapeCsvCell } = await import("../src/lib/csv.ts");
const { mergeImportedConsent, overallConsentStatus } =
  await import("../src/lib/consent.ts");
const { dashboardPublishState } = await import("../src/lib/publishing.ts");
const db = await import("../src/lib/db.ts");

test("phone/email alone never becomes consent; email is kept", () => {
  const preview = previewClientImport(
    [
      "name,phone,email,service,last_visit",
      "Jessica M.,(312) 555-0142,Jess@Example.com,Gel-X fill,2026-12-01",
      "Anna,3125550199,anna@example.com,acrylic,2026-12-02",
    ].join("\n"),
    "2026-12-22",
  );
  assert.equal(preview.counts.valid, 2);
  assert.equal(preview.clients[0].email, "jess@example.com");
  for (const c of preview.clients) {
    assert.equal(c.consentSms, "unknown");
    assert.equal(c.consentEmail, "unknown");
    assert.equal(c.consentSource, "");
  }
  // Bare paste lines keep the email too, still no consent inferred.
  const bare = previewClientImport(
    "Maria, maria@example.com, 312-555-0111, gel, 2026-12-01",
    "2026-12-22",
  );
  assert.equal(bare.clients[0].email, "maria@example.com");
  assert.equal(bare.clients[0].consentEmail, "unknown");
  assert.equal(bare.clients[0].consentSms, "unknown");
});

test("explicit consent columns split per channel with time/source", () => {
  const preview = previewClientImport(
    [
      "name,phone,email,service,last_visit,cycle_days,consent_sms,consent_email,consent_sms_at,consent_email_at,consent_source",
      "Jessica,(312) 555-0142,jess@example.com,Gel-X,2026-12-01,18,confirmed,opted_out,2026-11-01T10:00:00Z,2026-11-02,join_qr",
      "Anna,3125550199,anna@example.com,acrylic,2026-12-02,21,yes,pending,,2099-01-01,",
      "Bea,3125550133,,dip,2026-12-03,25,confirmed,confirmed,,,pos",
    ].join("\n"),
    "2026-12-22",
  );
  const [jess, anna, bea] = preview.clients;
  assert.equal(jess.consentSms, "confirmed");
  assert.equal(jess.consentEmail, "opted_out");
  assert.equal(jess.consentSmsAt, "2026-11-01T10:00:00.000Z");
  assert.equal(jess.consentEmailAt, "2026-11-02T00:00:00.000Z");
  assert.equal(jess.consentSource, "join_qr");
  assert.equal(jess.cycleDays, 18);
  assert.equal(anna.consentSms, "pending"); // confirmed without timestamp is not evidence
  assert.equal(anna.consentEmail, "pending");
  assert.equal(anna.consentEmailAt, ""); // future time dropped
  assert.equal(anna.consentSource, "csv_import");
  assert.ok(preview.rows[1].warnings.includes("consent_time_invalid"));
  // Confirmed email consent without an email is flagged, not hidden.
  assert.ok(preview.rows[2].warnings.includes("consent_without_contact"));
  assert.equal(bea.consentEmail, "pending"); // no timestamp, no email
});

test("generic consent: opt-out hits both, ambiguous channel stays pending", () => {
  const preview = previewClientImport(
    [
      "name,phone,email,consent_status",
      "Phone Only,3125550142,,confirmed",
      "Both,3125550199,both@example.com,confirmed",
      "Out,3125550133,out@example.com,opted_out",
    ].join("\n"),
    "2026-12-22",
  );
  assert.equal(preview.clients[0].consentSms, "pending"); // generic confirmed, no timestamp
  assert.equal(preview.clients[0].consentEmail, "unknown");
  assert.equal(preview.clients[1].consentSms, "pending");
  assert.equal(preview.clients[1].consentEmail, "pending");
  assert.ok(preview.rows[1].warnings.includes("consent_channel_ambiguous"));
  assert.equal(preview.clients[2].consentSms, "opted_out");
  assert.equal(preview.clients[2].consentEmail, "opted_out");
  assert.equal(parseConsentValue("maybe"), "unknown");
  assert.equal(parseConsentValue(""), "unknown");
});

test("opt-out always wins: same file, stored confirmed, stored opt-out", () => {
  assert.equal(mergeImportedConsent("confirmed", "opted_out"), "opted_out");
  assert.equal(mergeImportedConsent("opted_out", "confirmed"), "opted_out");
  assert.equal(mergeImportedConsent("confirmed", "unknown"), "confirmed");
  assert.equal(mergeImportedConsent("unknown", "confirmed"), "confirmed");
  assert.equal(overallConsentStatus("opted_out", "confirmed"), "confirmed");
  assert.equal(overallConsentStatus("opted_out", "unknown"), "opted_out");

  // Same person twice in one file: later opt-out line wins.
  const twice = previewClientImport(
    [
      "name,phone,consent_sms",
      "Jessica,3125550142,confirmed",
      "Jessica,3125550142,opted_out",
    ].join("\n"),
    "2026-12-22",
  );
  assert.equal(twice.clients.length, 1);
  assert.equal(twice.clients[0].consentSms, "opted_out");
  assert.equal(twice.rows[1].consentEffect, "opt_out_applies");

  // Against stored clients: preview states the effect per duplicate.
  const existing = [
    { id: 1, name: "Stored Confirmed", phone: "3125550142", email: "", lastVisit: "2026-11-01", consentSms: "confirmed", consentEmail: "unknown" },
    { id: 2, name: "Stored Out", phone: "3125550199", email: "", lastVisit: "2026-11-01", consentSms: "opted_out", consentEmail: "unknown" },
    { id: 3, name: "Stored Unknown", phone: "3125550133", email: "", lastVisit: "2026-11-01", consentSms: "unknown", consentEmail: "unknown" },
  ];
  const preview = previewClientImport(
    [
      "name,phone,consent_sms",
      "Stored Confirmed,3125550142,opted_out",
      "Stored Out,3125550199,confirmed",
      "Stored Unknown,3125550133,confirmed",
    ].join("\n"),
    "2026-12-22",
    21,
    existing,
  );
  assert.equal(preview.counts.valid, 0);
  assert.equal(preview.counts.duplicate, 3);
  assert.equal(preview.rows[0].consentEffect, "opt_out_applies");
  assert.equal(preview.rows[0].duplicateOfId, 1);
  assert.equal(preview.rows[1].consentEffect, "no_change"); // confirmed w/o timestamp downgraded to pending, opt-out untouched
  assert.equal(preview.rows[2].consentEffect, "consent_updates");
  assert.equal(preview.counts.consentUpdates, 2);
});

test("export CSV is formula-safe and re-imports losslessly (real DB)", () => {
  const owner = db.createUser("roundtrip@example.com", "hash");
  const seeded = [
    db.createClient(owner.id, {
      name: '=HYPERLINK("https://evil.example","x")',
      phone: "+13125550142", email: "evil@example.com", service: "Gel-X",
      lastVisit: "2026-12-01", cycleDays: 18,
      consentSms: "confirmed", consentEmail: "opted_out",
      consentSmsAt: "2026-11-01T10:00:00.000Z",
      consentEmailAt: "2026-11-02T00:00:00.000Z", consentSource: "join_qr",
    }),
    db.createClient(owner.id, {
      name: "Nguyễn, Lan", phone: "(312) 555-0199", email: "lan@example.com",
      service: 'Gel "luxury" set', lastVisit: "2026-12-02", cycleDays: 25,
      consentSms: "unknown", consentEmail: "confirmed",
      consentEmailAt: "2026-11-03T00:00:00.000Z", consentSource: "csv_import",
    }),
    db.createClient(owner.id, {
      name: "@Mention Mai", phone: "", email: "", service: "Pedicure",
      lastVisit: "2026-12-03", cycleDays: 35,
    }),
  ];
  assert.equal(seeded[0].consentStatus, "confirmed");
  assert.equal(seeded[2].consentStatus, "unknown");

  const csv = buildClientsCsv(db.listAllClients(owner.id));
  // Formula cells are guarded, header is the importer's own column names.
  assert.ok(csv.startsWith("name,phone,email,service,last_visit,cycle_days,consent_sms,"));
  assert.ok(csv.includes(`"'=HYPERLINK`));
  assert.ok(csv.includes(`"'@Mention Mai"`));
  assert.equal(escapeCsvCell("=1+1"), `"'=1+1"`);
  assert.equal(escapeCsvCell("plain"), `"plain"`);

  // Re-import into a fresh account: nothing lost, nothing invented.
  const preview = previewClientImport(csv, "2026-12-22");
  assert.equal(preview.counts.valid, 3);
  assert.equal(preview.counts.error, 0);
  const other = db.createUser("roundtrip2@example.com", "hash");
  for (const client of preview.clients) db.createClient(other.id, client);
  const before = db.listAllClients(owner.id).map(stripClient);
  const after = db.listAllClients(other.id).map(stripClient);
  const byName = (a: { name: string }, b: { name: string }) =>
    a.name.localeCompare(b.name);
  assert.deepEqual(after.sort(byName), before.sort(byName));

  // Re-import into the same account: all duplicates, zero changes.
  const again = previewClientImport(csv, "2026-12-22", 21, db.listAllClients(owner.id));
  assert.equal(again.counts.valid, 0);
  assert.equal(again.counts.duplicate, 3);
  assert.equal(again.counts.consentUpdates, 0);
  for (const row of again.rows) {
    // Name+date-only duplicates carry no identity match and never merge.
    if (!row.duplicateOfId) continue;
    assert.equal(
      db.applyImportedConsent(owner.id, row.duplicateOfId, row.client!),
      false,
    );
  }
  assert.equal(db.listAllClients(owner.id).length, 3);
});

function stripClient(c: ReturnType<typeof db.listAllClients>[number]) {
  return {
    name: c.name, phone: c.phone, email: c.email, service: c.service,
    lastVisit: c.lastVisit, cycleDays: c.cycleDays,
    consentSms: c.consentSms, consentEmail: c.consentEmail,
    consentSmsAt: c.consentSmsAt, consentEmailAt: c.consentEmailAt,
    consentSource: c.consentSource, consentStatus: c.consentStatus,
  };
}

test("duplicate opt-out lands in DB; stored opt-out cannot be resurrected", () => {
  const owner = db.createUser("optout@example.com", "hash");
  const client = db.createClient(owner.id, {
    name: "Jessica", phone: "3125550142", email: "jess@example.com",
    service: "gel", lastVisit: "2026-12-01", cycleDays: 18,
    consentSms: "confirmed", consentEmail: "confirmed", consentSource: "join_qr",
  });
  const out = previewClientImport(
    "name,phone,consent_sms\nJessica,3125550142,opted_out",
    "2026-12-22", 21, db.listAllClients(owner.id),
  );
  assert.equal(out.counts.consentUpdates, 1);
  assert.equal(
    db.applyImportedConsent(owner.id, out.rows[0].duplicateOfId!, out.rows[0].client!),
    true,
  );
  let stored = db.getClient(owner.id, client.id)!;
  assert.equal(stored.consentSms, "opted_out");
  assert.equal(stored.consentEmail, "confirmed"); // other channel untouched
  assert.equal(stored.consentStatus, "confirmed");

  // An older export saying confirmed must not undo the opt-out.
  const back = previewClientImport(
    "name,phone,consent_sms\nJessica,3125550142,confirmed",
    "2026-12-22", 21, db.listAllClients(owner.id),
  );
  assert.equal(back.rows[0].consentEffect, "no_change"); // confirmed w/o timestamp -> pending, opt-out stands
  assert.equal(
    db.applyImportedConsent(owner.id, back.rows[0].duplicateOfId!, back.rows[0].client!),
    false,
  );
  stored = db.getClient(owner.id, client.id)!;
  assert.equal(stored.consentSms, "opted_out");
  // Ledger recorded the revocation in the sms domain only.
  const events = db.listConsentEvents(owner.id, "customer_sms");
  assert.ok(events.some((e) => e.action === "revoked" && e.detail === "import_merge"));
});

test("dashboard publish state: uncertain/inflight block, failed may retry", () => {
  assert.deepEqual(dashboardPublishState([]), { state: "none", canPublishInPlace: true });
  assert.deepEqual(dashboardPublishState(["failed"]), { state: "failed", canPublishInPlace: true });
  assert.deepEqual(dashboardPublishState(["cancelled"]), { state: "none", canPublishInPlace: true });
  for (const status of ["pending_approval", "approved", "publishing"]) {
    assert.equal(dashboardPublishState([status]).canPublishInPlace, false);
  }
  assert.equal(dashboardPublishState(["published"]).canPublishInPlace, false);
  // Uncertain wins over everything — no blind retry from the dashboard.
  assert.deepEqual(dashboardPublishState(["failed", "uncertain"]), {
    state: "uncertain", canPublishInPlace: false,
  });
  assert.deepEqual(dashboardPublishState(["published", "uncertain"]), {
    state: "uncertain", canPublishInPlace: false,
  });
});

test("dashboard ready list publishes in place; dialog keeps explicit channel + email default", () => {
  const page = readFileSync("src/app/app/page.tsx", "utf8");
  assert.match(page, /ReadyPostCard/);
  assert.match(page, /dashboardPublishState\(jobsByContent\.get\(item\.id\)/);
  const card = readFileSync("src/components/ReadyPostCard.tsx", "utf8");
  assert.match(card, /ReadyPostActions/);
  const actions = readFileSync("src/components/ReadyPostActions.tsx", "utf8");
  assert.match(actions, /PublishDialog/);
  assert.match(actions, /Check channel first/);
  assert.match(actions, /Kiểm tra kênh trước/);
  const dialog = readFileSync("src/components/PublishDialog.tsx", "utf8");
  // No silent channel pick when several are connected and none chosen before.
  assert.match(dialog, /list\.length === 1/);
  assert.doesNotMatch(dialog, /saved : list\[0\]/);
  // Uncertain outcome surfaces reconcile copy, not a retry button.
  assert.match(dialog, /status === "uncertain"/);
  assert.match(dialog, /t\.dialog\.uncertain/);
  assert.match(dialog, /t\.dialog\.emailApprovalNote/);
  const rebook = readFileSync("src/components/RebookStudio.tsx", "utf8");
  assert.match(rebook, /\/api\/clients\/export/);
  assert.match(rebook, /consentLine/);
});
