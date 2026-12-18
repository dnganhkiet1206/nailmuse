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
    blurb: "Try NailMuse with a few weeks of content on us.",
    features: [
      "7 generations/month (1 generation = one calendar or one campaign)",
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
      "30 generations/month — about a fresh calendar every week, plus campaigns",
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
      "200 generations/month for daily posting and frequent campaigns",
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

export function planName(plan: string): string {
  if (plan === "demo") return "Demo";
  return PLANS.find((p) => p.id === plan)?.name ?? "Free";
}

export function monthKey(date: Date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
