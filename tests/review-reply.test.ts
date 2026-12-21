import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  generateCampaign,
  generateRebookMessage,
  generateReviewReply,
  isSafeReviewReply,
} from "../src/lib/ai.ts";
import {
  buildTemplateCampaign,
  buildTemplateReviewReply,
} from "../src/lib/templates.ts";
import type { Profile } from "../src/lib/types.ts";

const profile: Profile = {
  userId: 1,
  salonName: "Luxe Nails",
  city: "Austin, TX",
  services: "Gel Manicure $45",
  specialties: "Gel-X",
  tone: "friendly",
  bookingLink: "https://example.com/book",
  reviewLink: "",
  audience: "Regulars",
  offer: "20% off first visit",
  updatedAt: "2026-12-18T00:00:00.000Z",
};

test("rebook reminder template reads naturally with and without a service", async () => {
  const withService = await generateRebookMessage(
    profile,
    { name: "Jessica M.", service: "Gel-X fill", weeks: 3 },
    { allowAi: false },
  );
  assert.equal(withService.source, "template");
  assert.ok(withService.message.startsWith("Hi Jessica, it's Luxe Nails"));
  assert.ok(withService.message.includes("about 3 weeks since your Gel-X fill"));
  assert.ok(withService.message.includes("https://example.com/book"));
  assert.ok(withService.message.endsWith("Reply STOP to opt out."));

  const noService = await generateRebookMessage(
    profile,
    { name: "Maria", service: "", weeks: 1 },
    { allowAi: false },
  );
  assert.ok(noService.message.includes("about 1 week since your last set"));
  assert.ok(!noService.message.includes("1 weeks"));
  assert.ok(!noService.message.includes("your your"));
});

test("review-reply guardrail blocks compensation, review-change asks, legal threats, and too-short text", () => {
  const unsafe = [
    "",
    "Thanks!",
    "Thanks for visiting! We'd be happy to offer you a full refund for your last visit.",
    "We're sorry — your next manicure is on us.",
    "We want to make it up to you, so please come back soon.",
    "Please remove your review and we can discuss this matter further.",
    "Thanks for the feedback. Please change your review to 5 stars.",
    "If you don't take this down, we will take legal action.",
    "Come back for 20% off your next visit as an apology.",
  ];
  for (const reply of unsafe) {
    assert.equal(isSafeReviewReply(reply), false, `should block: ${reply}`);
  }
});

test("review-reply guardrail allows calm, safe replies", () => {
  const safe = [
    "Hi Maria, thank you so much for the kind words! We're thrilled you loved your gel set and can't wait to see you again at Luxe Nails.",
    "Hi there, thank you for sharing this. We're sorry your visit fell short of what you expected — please reach out to us at the salon so we can hear more.",
  ];
  for (const reply of safe) {
    assert.equal(isSafeReviewReply(reply), true, `should allow: ${reply}`);
  }
});

test("template review replies are safe for every rating and sign with the salon", () => {
  for (const rating of [1, 2, 3, 4, 5]) {
    const reply = buildTemplateReviewReply(profile, {
      rating,
      reviewerName: "Maria T.",
      reviewText: "My nails chipped and I want a refund.",
      notes: "She asked for a refund; we already fixed it.",
    }).reply;
    assert.equal(isSafeReviewReply(reply), true, `rating ${rating}: ${reply}`);
    assert.ok(reply.includes("Luxe Nails"));
    assert.equal(
      /refund|discount|free|gift|coupon|remove|change your review|legal action/i.test(
        reply,
      ),
      false,
      `rating ${rating}: ${reply}`,
    );
  }
});

test("template review reply strips unsafe characters from reviewer names", () => {
  const reply = buildTemplateReviewReply(profile, {
    rating: 5,
    reviewerName: "<script>\nBad Name",
    reviewText: "Loved it!",
    notes: "",
  }).reply;
  assert.ok(!reply.includes("<"));
  assert.ok(!reply.includes(">"));
  assert.equal(isSafeReviewReply(reply), true);
});

test("generateReviewReply falls back to a safe template when AI is not configured", async () => {
  const saved = { ...process.env };
  delete process.env.AI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.AI_BASE_URL;
  try {
    const result = await generateReviewReply(
      profile,
      {
        rating: 1,
        reviewerName: "",
        reviewText: "Chipped in two days and I asked for a refund.",
        notes: "Owner refunded already.",
      },
      { allowAi: true },
    );
    assert.equal(result.source, "template");
    assert.ok(result.notice);
    assert.equal(isSafeReviewReply(result.reply.reply), true);
    assert.ok(!/refund/i.test(result.reply.reply));
  } finally {
    process.env = saved;
  }
});

test("rebook campaign template includes SMS opt-out and avoids invented timelines", () => {
  const sms = buildTemplateCampaign(profile, {
    campaignType: "rebook",
    channel: "SMS",
    offer: "",
    notes: "",
  });
  assert.ok(sms.body.includes("Reply STOP to opt out."));
  assert.ok(sms.body.length < 300);
  assert.equal(/\b\d+\s*weeks?\b/i.test(sms.body), false);
  assert.equal(/\bguarantee\b/i.test(sms.body), false);

  const email = buildTemplateCampaign(profile, {
    campaignType: "rebook",
    channel: "Email",
    offer: "a small thank-you when you rebook",
    notes: "",
  });
  assert.ok(email.body.includes("a small thank-you when you rebook"));
  assert.ok(email.headline.length > 0);
});

test("generateCampaign rebook falls back cleanly without AI", async () => {
  const saved = { ...process.env };
  delete process.env.AI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.AI_BASE_URL;
  try {
    const result = await generateCampaign(
      profile,
      { campaignType: "rebook", channel: "SMS", offer: "", notes: "" },
      { allowAi: true },
    );
    assert.equal(result.source, "template");
    assert.ok(result.campaign.body.includes("Reply STOP to opt out."));
  } finally {
    process.env = saved;
  }
});

// ---- DB: feedback column, migration from older DB, reply counts ----

const dir = mkdtempSync(path.join(tmpdir(), "polisha-feedback-"));
process.env.NM_DB_PATH = path.join(dir, "legacy.db");

// Simulate a database created by an earlier build without content_items.feedback.
const legacy = new DatabaseSync(process.env.NM_DB_PATH);
legacy.exec(`
  CREATE TABLE content_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    platform TEXT NOT NULL DEFAULT '',
    format TEXT NOT NULL DEFAULT '',
    day_label TEXT NOT NULL DEFAULT '',
    hook TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    hashtags TEXT NOT NULL DEFAULT '[]',
    visual_idea TEXT NOT NULL DEFAULT '',
    cta TEXT NOT NULL DEFAULT '',
    best_time TEXT NOT NULL DEFAULT '',
    tips TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'new',
    goal TEXT NOT NULL DEFAULT '',
    channel TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'template',
    created_at TEXT NOT NULL
  );
`);
legacy.close();

const db = await import("../src/lib/db.ts");

test("legacy DB gets a feedback column and feedback updates are owner-scoped", () => {
  const user = db.createUser(`owner-${Date.now()}@luxenails.com`, "hash");
  assert.equal(
    db.updateContentFeedback(user.id, 999999, "yes"),
    false,
  );

  const item = db.insertContent(user.id, {
    kind: "reply",
    title: "5-star review reply",
    platform: "Google review",
    format: "",
    dayLabel: "",
    hook: "Reply to Maria",
    body: "Thank you so much for the kind words — we can't wait to see you again!",
    hashtags: [],
    visualIdea: "",
    cta: "Copy & post on Google",
    bestTime: "",
    tips: [],
    goal: "review_reply",
    channel: "Google",
    source: "template",
  });
  assert.equal(item.kind, "reply");
  assert.equal(item.feedback, "");
  assert.equal(db.updateContentFeedback(user.id, item.id, "yes"), true);
  assert.equal(db.getContent(user.id, item.id)?.feedback, "yes");

  // Editing copy keeps saved feedback; changing status keeps it too.
  const edited = db.updateContent(user.id, item.id, { body: "Edited reply text." });
  assert.equal(edited?.feedback, "yes");
  assert.equal(db.updateContentStatus(user.id, item.id, "used"), true);
  const after = db.getContent(user.id, item.id);
  assert.equal(after?.feedback, "yes");
  assert.equal(after?.status, "used");

  // Another user cannot change feedback on someone else's item.
  const other = db.createUser(`other-${Date.now()}@luxenails.com`, "hash");
  assert.equal(db.updateContentFeedback(other.id, item.id, "no"), false);
  assert.equal(db.getContent(user.id, item.id)?.feedback, "yes");
});

test("counts separate posts, campaigns, replies, and used items", () => {
  const user = db.createUser(`counts-${Date.now()}@luxenails.com`, "hash");
  const base = {
    title: "",
    platform: "Instagram",
    format: "Reel",
    dayLabel: "Mon",
    hook: "Hook",
    body: "Body",
    hashtags: [],
    visualIdea: "",
    cta: "",
    bestTime: "",
    tips: [],
    goal: "",
    channel: "",
    source: "template",
  };
  db.insertContent(user.id, { ...base, kind: "post" });
  db.insertContent(user.id, { ...base, kind: "campaign" });
  const reply = db.insertContent(user.id, { ...base, kind: "reply" });
  db.updateContentStatus(user.id, reply.id, "used");
  assert.deepEqual(db.countContentByKind(user.id), {
    posts: 1,
    campaigns: 1,
    replies: 1,
    used: 1,
  });
});

test("cancellation-fill campaign uses the owner's slot and SMS opt-out", () => {
  const sms = buildTemplateCampaign(profile, {
    campaignType: "cancellation_fill",
    channel: "SMS",
    offer: "today 2:30 PM, gel fill",
    notes: "",
  });
  assert.ok(sms.body.includes("today 2:30 PM, gel fill"));
  assert.ok(sms.body.includes("Reply STOP to opt out."));
  assert.ok(sms.body.length < 300);
  assert.ok(sms.tips.some((tip) => tip.includes("exact day, time and service")));
});
