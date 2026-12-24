import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

// Point the DB at a throwaway file before importing the module under test.
process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "polisha-test-")),
  "test.db",
);

const db = await import("../src/lib/db.ts");
const { buildWaitlistCsv, escapeCsvCell } = await import("../src/lib/csv.ts");
const { legalIdentity, LEGAL_PLACEHOLDERS } = await import(
  "../src/lib/legal.ts"
);
const { FREE_TOOL_TEMPLATE_NOTE, FREE_TOOL_CALCULATOR_NOTE } = await import(
  "../src/lib/freeTools.ts"
);

test("export paging returns every content row, no total cap", () => {
  const user = db.createUser(`export-${Date.now()}@luxenails.com`, "hash");
  for (let i = 0; i < 23; i += 1) {
    db.insertContent(user.id, {
      kind: "post",
      title: `Item ${i}`,
      platform: "Instagram",
      format: "Reel",
      dayLabel: "Monday",
      hook: `Hook ${i}`,
      body: "Body",
      hashtags: [],
      visualIdea: "",
      cta: "",
      bestTime: "",
      tips: [],
      goal: "",
      channel: "",
      source: "template",
    });
  }
  // Tiny page size proves the loop; default page size proves completeness.
  assert.equal(db.listAllContent(user.id, 5).length, 23);
  assert.equal(db.listAllContent(user.id).length, db.countContent(user.id));
  const ids = db.listAllContent(user.id, 5).map((c) => c.id);
  assert.equal(new Set(ids).size, 23, "no duplicated rows across pages");
});

test("export paging returns clients beyond the old silent 500 cap", () => {
  const user = db.createUser(`clients-${Date.now()}@luxenails.com`, "hash", "pro");
  for (let i = 0; i < 505; i += 1) {
    db.createClient(user.id, {
      name: `Client ${i}`,
      phone: "555-0100",
      service: "Gel-X set",
      lastVisit: "2026-12-01",
      cycleDays: 21,
    });
  }
  assert.equal(db.countClients(user.id), 505);
  assert.equal(db.listClients(user.id).length, 500, "page load stays bounded");
  const all = db.listAllClients(user.id);
  assert.equal(all.length, 505, "export gets everyone, not just page one");
  assert.equal(new Set(all.map((c) => c.id)).size, 505);
});

test("admin waitlist paging returns signups beyond the old 500 cap", () => {
  for (let i = 0; i < 505; i += 1) {
    db.addToWaitlist(`salon${i}@example.com`, `Salon ${i}`, "Houston");
  }
  assert.equal(db.countWaitlist(), 505);
  assert.equal(db.listWaitlist().length, 500, "single page stays bounded");
  const all = db.listAllWaitlist();
  assert.equal(all.length, 505);
  assert.equal(all[0].email, "salon0@example.com", "oldest first");
  assert.equal(all[504].email, "salon504@example.com", "nobody skipped");
});

test("waitlist CSV has a header row and neutralizes formula injection", () => {
  const csv = buildWaitlistCsv([
    {
      email: "a@example.com",
      salonName: '=HYPERLINK("https://evil.example","x")',
      city: 'Houston "TX"',
      createdAt: "2026-12-21T00:00:00.000Z",
    },
    {
      email: "b@example.com",
      salonName: "@SUM(1+1)",
      city: "Dallas",
      createdAt: "2026-12-21T01:00:00.000Z",
    },
  ]);
  const lines = csv.split("\n");
  assert.equal(lines[0], "email,salon_name,city,created_at");
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes(`"'=HYPERLINK`), "formula cell is text, not code");
  assert.ok(lines[1].includes('"Houston ""TX"""'), "quotes are doubled");
  assert.ok(lines[2].includes(`"'@SUM(1+1)"`));
  assert.equal(escapeCsvCell("plain"), '"plain"');
  assert.equal(escapeCsvCell("-2+3"), `"'-2+3"`);
});

test("legal identity comes from env, never invented", () => {
  const empty = legalIdentity({});
  assert.deepEqual(empty, {
    businessName: null,
    contactEmail: null,
    mailingAddress: null,
    complete: false,
    missing: [
      "LEGAL_BUSINESS_NAME",
      "LEGAL_CONTACT_EMAIL",
      "LEGAL_MAILING_ADDRESS",
    ],
  });

  const full = legalIdentity({
    LEGAL_BUSINESS_NAME: "  Example Nails LLC ",
    LEGAL_CONTACT_EMAIL: "hello@example.com",
    LEGAL_MAILING_ADDRESS: "1 Main St, Houston, TX",
  });
  assert.equal(full.complete, true);
  assert.equal(full.businessName, "Example Nails LLC");
  assert.deepEqual(full.missing, []);

  // A malformed email counts as not configured, not as a contact address.
  const bad = legalIdentity({ LEGAL_CONTACT_EMAIL: "not-an-email" });
  assert.equal(bad.contactEmail, null);
  assert.ok(bad.missing.includes("LEGAL_CONTACT_EMAIL"));

  for (const placeholder of Object.values(LEGAL_PLACEHOLDERS)) {
    assert.match(placeholder.en, /to be updated before paid plans open/);
    assert.match(placeholder.vi, /sẽ cập nhật trước khi mở bán/);
  }
});

test("free tool copy says templates, not live AI, in EN and VI", () => {
  assert.match(FREE_TOOL_TEMPLATE_NOTE.en, /ready-made templates/);
  assert.match(FREE_TOOL_TEMPLATE_NOTE.en, /does not call live AI/);
  assert.match(FREE_TOOL_TEMPLATE_NOTE.vi, /mẫu câu viết sẵn/);
  assert.match(FREE_TOOL_TEMPLATE_NOTE.vi, /không gọi AI trực tiếp/);
  assert.match(FREE_TOOL_CALCULATOR_NOTE.en, /not AI/);
  assert.match(FREE_TOOL_CALCULATOR_NOTE.vi, /không phải AI/);
});

test("hub, every free tool and legal pages carry the honest copy", () => {
  const root = path.join(import.meta.dirname, "..");
  const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");
  const toolPages = [
    "src/app/free-tools/page.tsx",
    "src/app/free-nail-caption-generator/page.tsx",
    "src/app/free-google-review-reply-generator/page.tsx",
    "src/app/free-google-business-profile-post-generator/page.tsx",
    "src/app/free-january-rebooking-text-generator/page.tsx",
    "src/app/free-valentine-nail-booking-text-generator/page.tsx",
    "src/app/free-win-back-client-text-generator/page.tsx",
    "src/app/free-cancellation-waitlist-text-generator/page.tsx",
    "src/app/empty-chair-calculator/page.tsx",
  ];
  for (const page of toolPages) {
    assert.ok(
      read(page).includes("<FreeToolHonestyNote"),
      `${page} shows the template/calculator note`,
    );
  }
  for (const page of ["src/app/terms/page.tsx", "src/app/privacy/page.tsx"]) {
    const src = read(page);
    assert.ok(src.includes("<LegalIdentity"), `${page} uses env config`);
    assert.ok(!src.includes("[your"), `${page} has no bracket placeholder`);
  }
});

test("complete export includes owner domains with safe columns; delete removes ledger+waitlist", () => {
  const email = `complete-${Date.now()}@luxenails.com`;
  const user = db.createUser(email, "hash");
  db.ensureProfile(user.id);
  db.setAvgTicketCents(user.id, 6000);
  db.updateJoinOffer(user.id, { enabled: true, discountPercent: 10 });
  const client = db.createClient(user.id, {
    name: "Anna",
    phone: "+17135550100",
    email: "anna@example.com",
    service: "Gel fill",
    lastVisit: "2026-12-01",
    cycleDays: 18,
  });
  db.recordConsentEvent({
    userId: user.id,
    clientId: client.id,
    domain: "customer_email",
    action: "confirmed",
    channel: "email",
    source: "join",
  });
  db.recordOutcome(user.id, "chair_filled");
  db.addToWaitlist(email, "Luxe", "Houston");
  const link = db.createCampaignLink(user.id, {
    code: `export-${user.id}`,
    name: "Export",
    source: "facebook",
    destinationUrl: "https://book.example.com",
  });
  db.recordSelfReportedBooking(user.id, link.code);

  const exported = db.exportUserData(user.id);
  assert.equal(exported.account?.email, email);
  assert.equal(exported.profile?.avg_ticket_cents, 6000);
  assert.equal(exported.profile?.join_enabled, 1);
  assert.equal(exported.clients[0]?.email, "anna@example.com");
  assert.equal(exported.consentEvents.length, 1);
  assert.equal(exported.outcomeEvents.length, 1);
  assert.equal(exported.campaignLinks.length, 1);
  assert.equal(exported.attributionEvents.length, 1);
  assert.equal(exported.waitlist.length, 1);
  const json = JSON.stringify(exported);
  assert.doesNotMatch(json, /password_hash|token_encrypted|confirm_token|unsubscribe_token/);

  db.deleteUser(user.id);
  assert.equal(db.getUserById(user.id), null);
  assert.equal(db.listConsentEvents(user.id).length, 0);
  assert.equal(db.listAllWaitlist().some((row) => row.email === email), false);
});
