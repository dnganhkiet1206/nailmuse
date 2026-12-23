import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-consent-")), "test.db");

const { canMessageClient, normalizeUsPhone, normalizeEmail, slugifySalon } =
  await import("../src/lib/consent.ts");
const db = await import("../src/lib/db.ts");

test("phone/email normalization", () => {
  assert.equal(normalizeUsPhone("(555) 234-5678"), "+15552345678");
  assert.equal(normalizeUsPhone("1-555-234-5678"), "+15552345678");
  assert.equal(normalizeUsPhone("12345"), "");
  assert.equal(normalizeUsPhone("(055) 234-5678"), "");
  assert.equal(normalizeEmail("  A@B.com "), "a@b.com");
  assert.equal(normalizeEmail("nope"), "");
  assert.equal(slugifySalon("Luxe Nails & Spa"), "luxe-nails-spa");
  assert.equal(canMessageClient("confirmed"), true);
  assert.equal(canMessageClient("pending"), false);
  assert.equal(canMessageClient("opted_out"), false);
  assert.equal(canMessageClient("unknown"), false);
});

test("join offer, signup, double opt-in, unsubscribe", () => {
  const user = db.createUser("owner@example.com", "hash");
  const offer = db.getOrCreateJoinOffer(user.id);
  assert.ok(offer.slug.length > 3);
  assert.equal(offer.enabled, false);
  const updated = db.updateJoinOffer(user.id, { enabled: true, discountPercent: 20 });
  assert.equal(updated.enabled, true);
  assert.equal(updated.discountPercent, 20);
  assert.equal(db.getJoinOfferBySlug(offer.slug)?.userId, user.id);
  assert.equal(db.getJoinOfferBySlug("../etc"), null);

  // Phone-only signup confirms immediately and lands in rebook list.
  const phoneSignup = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Jessica",
    phone: "+15552345678",
    email: "",
    discountPercent: 20,
    source: "qr",
    doubleOptIn: false,
    smsConsent: true,
  });
  // SMS stays pending until provider double opt-in (reply YES).
  assert.equal(phoneSignup.status, "pending_sms");
  assert.match(phoneSignup.discountCode, /^WELCOME20-/);
  const clients = db.listClients(user.id);
  assert.equal(clients.length, 1);
  assert.equal(clients[0].consentStatus, "pending");
  assert.equal(clients[0].consentSms, "pending");

  // Same phone again: already, same code, no duplicate client.
  const again = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Jessica",
    phone: "+15552345678",
    email: "",
    discountPercent: 20,
    source: "post",
    doubleOptIn: false,
    smsConsent: true,
  });
  assert.equal(again.status, "pending_sms");
  assert.equal(again.discountCode, ""); // repeat public signup never re-discloses an existing code
  assert.equal(db.listClients(user.id).length, 1);

  // Email signup with double opt-in stays pending until token confirm.
  const emailSignup = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Anna",
    phone: "",
    email: "anna@example.com",
    discountPercent: 20,
    source: "post",
    doubleOptIn: true,
    emailConsent: true,
  });
  assert.equal(emailSignup.status, "pending");
  assert.deepEqual(db.consentCounts(user.id), { confirmed: 0, pending: 2 });
  assert.equal(db.confirmConsentByToken("wrong-token"), null);
  const confirmed = db.confirmConsentByToken(emailSignup.confirmToken);
  assert.equal(confirmed?.discountCode, emailSignup.discountCode);
  // Token is single-use.
  assert.equal(db.confirmConsentByToken(emailSignup.confirmToken), null);
  assert.deepEqual(db.consentCounts(user.id), { confirmed: 1, pending: 1 });

  // Unsubscribe flips status and blocks messaging.
  assert.equal(db.unsubscribeByToken(emailSignup.unsubscribeToken), true);
  const anna = db.listClients(user.id).find((c) => c.email === "anna@example.com");
  assert.equal(anna?.consentStatus, "opted_out");
  assert.equal(canMessageClient(anna?.consentStatus ?? ""), false);
});

test("join signup never merges two identities or re-discloses codes", () => {
  const user = db.createUser("owner2@example.com", "hash");
  db.getOrCreateJoinOffer(user.id);
  const a = db.recordConsentSignup({
    salonUserId: user.id, name: "A", phone: "+15551112222", email: "a@example.com",
    discountPercent: 10, source: "qr", doubleOptIn: true,
    smsConsent: true, emailConsent: true,
  });
  const b = db.recordConsentSignup({
    salonUserId: user.id, name: "B", phone: "+15553334444", email: "b@example.com",
    discountPercent: 10, source: "qr", doubleOptIn: true,
    smsConsent: true, emailConsent: true,
  });
  assert.ok(a.discountCode && b.discountCode);
  const cross = db.recordConsentSignup({
    salonUserId: user.id, name: "Attacker", phone: "+15551112222",
    email: "b@example.com", discountPercent: 10, source: "qr",
    doubleOptIn: true, smsConsent: true, emailConsent: true,
  });
  assert.equal(cross.status, "already");
  assert.equal(cross.discountCode, "");
  assert.equal(cross.unsubscribeToken, "");
  const clients = db.listClients(user.id);
  assert.equal(clients.length, 2);
  assert.equal(clients.find((c) => c.phone === "+15551112222")?.email, "a@example.com");
  assert.equal(clients.find((c) => c.phone === "+15553334444")?.email, "b@example.com");
});

test("join cannot attach attacker email to an unverified phone record", () => {
  const user = db.createUser("owner3@example.com", "hash");
  db.createClient(user.id, {
    name: "Real Client",
    phone: "+15559998888",
    email: "",
    service: "Gel",
    lastVisit: "2026-12-01",
    cycleDays: 18,
  });
  const attack = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Attacker",
    phone: "+15559998888",
    email: "attacker@example.com",
    discountPercent: 10,
    source: "qr",
    doubleOptIn: true,
    smsConsent: true,
    emailConsent: true,
  });
  assert.equal(attack.status, "already");
  assert.equal(attack.confirmToken, "");
  const client = db.listClients(user.id)[0];
  assert.equal(client.email, "");
  assert.equal(client.consentEmail, "unknown");
});

test("opted-out client stays opted out until email confirmation", () => {
  const user = db.createUser("owner4@example.com", "hash");
  const signup = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Opt Out",
    phone: "",
    email: "optout@example.com",
    discountPercent: 10,
    source: "qr",
    doubleOptIn: true,
    emailConsent: true,
  });
  assert.ok(db.confirmConsentByToken(signup.confirmToken));
  assert.equal(db.unsubscribeByToken(signup.unsubscribeToken, "email"), true);
  const again = db.recordConsentSignup({
    salonUserId: user.id,
    name: "Opt Out",
    phone: "",
    email: "optout@example.com",
    discountPercent: 10,
    source: "qr",
    doubleOptIn: true,
    emailConsent: true,
  });
  const client = db.listClients(user.id)[0];
  assert.equal(client.consentEmail, "opted_out");
  assert.equal(client.consentStatus, "opted_out");
  assert.ok(again.confirmToken);
  assert.ok(db.confirmConsentByToken(again.confirmToken));
  assert.equal(db.listClients(user.id)[0].consentEmail, "confirmed");
});
