import { randomBytes } from "node:crypto";
import { hashPassword } from "./auth";
import {
  createUser,
  deleteOldGuests,
  getProfile,
  insertContent,
  updateProfile,
} from "./db";
import {
  buildTemplateCalendar,
  buildTemplateCampaign,
} from "./templates";
import type { User } from "./types";

/** Guest demo workspaces are cleaned up after this long. */
const GUEST_TTL_MS = 24 * 60 * 60 * 1000;

export function isDemoEmail(email: string): boolean {
  return /^demo(\+[a-f0-9]+)?@polisha\.app$/i.test(email);
}

function seedDemoContent(userId: number): void {
  updateProfile(userId, {
    salonName: "Luxe Nails & Spa",
    city: "Austin, TX",
    services:
      "Classic Manicure $30\nGel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40\nGel Pedicure $55\nCustom Nail Art from $10",
    specialties: "Gel-X, chrome & cat-eye designs, bridal sets",
    tone: "friendly",
    bookingLink: "https://luxenails.example.com/book",
    reviewLink: "https://g.page/r/luxe-nails/review",
    audience: "Women 25–45, students, brides, local regulars",
    offer: "Free accent nail with your first set",
    priceList:
      "Classic Manicure $30\nGel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40\nGel Pedicure $55",
    hours: "Mon–Sat 9am–7pm, Sun 11am–5pm",
    addressLine: "",
    cityName: "Austin",
    stateCode: "TX",
    postalCode: "",
    countryCode: "US",
    latitude: null,
    longitude: null,
    addressSource: "manual",
  });

  const profile = getProfile(userId);

  const calendar = buildTemplateCalendar(profile, {
    goal: "more_bookings",
    platforms: ["Instagram", "TikTok"],
    days: 3,
    notes: "",
  });
  for (const post of calendar) {
    insertContent(userId, {
      kind: "post",
      title: "",
      platform: post.platform,
      format: post.format,
      dayLabel: post.day,
      hook: post.hook,
      body: post.caption,
      hashtags: post.hashtags,
      visualIdea: post.visualIdea,
      cta: post.cta,
      bestTime: post.bestTime,
      tips: [],
      goal: "more_bookings",
      channel: "",
      source: "template",
    });
  }

  const campaign = buildTemplateCampaign(profile, {
    campaignType: "slow_day",
    channel: "SMS",
    offer: "",
    notes: "",
  });
  insertContent(userId, {
    kind: "campaign",
    title: campaign.title,
    platform: "",
    format: "",
    dayLabel: "",
    hook: campaign.headline,
    body: campaign.body,
    hashtags: [],
    visualIdea: "",
    cta: campaign.cta,
    bestTime: "",
    tips: campaign.tips,
    goal: "slow_day",
    channel: campaign.channel,
    source: "template",
  });
}

/**
 * Creates a private demo workspace for one visitor, pre-filled with a fictional
 * salon and a few sample posts/campaigns. Old guest workspaces are pruned.
 */
export async function createDemoWorkspace(): Promise<User> {
  deleteOldGuests(new Date(Date.now() - GUEST_TTL_MS).toISOString());

  const email = `demo+${randomBytes(5).toString("hex")}@polisha.app`;
  const user = createUser(
    email,
    await hashPassword(randomBytes(24).toString("hex")),
    "demo",
    true,
  );
  seedDemoContent(user.id);
  return user;
}
