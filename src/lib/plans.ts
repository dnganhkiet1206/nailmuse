export interface PlanInfo {
  id: string;
  name: string;
  price: number;
  limit: number;
  blurb: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: PlanInfo[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    limit: 7,
    blurb: "Try Polisha AI with a few weeks of content on us.",
    features: [
      "7 generations (calendar, campaign, reply, photo caption or booster) a month",
      "1- to 14-day content calendars",
      "All campaign types (SMS, Email, IG DM)",
      "Saved content library",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    price: 19,
    limit: 30,
    blurb: "For a salon posting every week.",
    features: [
      "30 generations (calendar, campaign, reply, photo caption or booster) a month — a fresh week of posts, plus campaigns",
      "1- to 14-day content calendars",
      "All campaign types (SMS, Email, IG DM)",
      "Saved content library",
    ],
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 39,
    limit: 200,
    blurb: "For busy salons filling the calendar every week.",
    features: [
      "200 generations (calendar, campaign, reply, photo caption or booster) a month for daily posting",
      "1- to 14-day content calendars",
      "All campaign types (SMS, Email, IG DM)",
      "Everything in Starter, with room to post daily",
    ],
  },
];

const LIMITS: Record<string, number> = {
  free: 7,
  starter: 30,
  pro: 200,
  demo: 20,
};

export function monthlyLimit(plan: string): number {
  return LIMITS[plan] ?? LIMITS.free;
}

/** Give-get referral: both salons earn extra monthly generations. */
export const REFERRAL_BONUS_PER_SALON = 5;
export const REFERRAL_BONUS_CAP = 20;

export function referralBonusFor(input: {
  /** Referred salons that count (non-guest, verified when email is on). */
  eligibleReferrals: number;
  /** This salon joined through another salon's invite and counts. */
  wasReferred: boolean;
}): number {
  const earned = Math.min(
    REFERRAL_BONUS_CAP,
    Math.max(0, Math.trunc(input.eligibleReferrals)) *
      REFERRAL_BONUS_PER_SALON,
  );
  // The advertised cap is the total bonus, including the join bonus.
  return Math.min(
    REFERRAL_BONUS_CAP,
    earned + (input.wasReferred ? REFERRAL_BONUS_PER_SALON : 0),
  );
}

export function planName(plan: string): string {
  if (plan === "demo") return "Demo";
  return PLANS.find((p) => p.id === plan)?.name ?? "Free";
}

export function monthKey(date: Date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
