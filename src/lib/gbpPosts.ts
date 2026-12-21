/**
 * Free Google Business Profile post generator (public funnel tool).
 * Pure templates: no AI cost, no signup, copy-ready in one tap.
 * GBP posts work best short, local (city + service), with one clear
 * call to action and no hashtag stuffing.
 */

export const GBP_GOALS = [
  { value: "open-slots", label: "Fill open slots", cta: "Book" },
  { value: "showcase", label: "Showcase a service", cta: "Book" },
  { value: "seasonal", label: "Seasonal sets", cta: "Book" },
  { value: "new-clients", label: "Welcome new clients", cta: "Learn more" },
] as const;

export type GbpGoal = (typeof GBP_GOALS)[number]["value"];

export function isGbpGoal(value: string): value is GbpGoal {
  return GBP_GOALS.some((goal) => goal.value === value);
}

export function gbpCta(goal: GbpGoal): string {
  return GBP_GOALS.find((g) => g.value === goal)?.cta ?? "Book";
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface GbpPostInput {
  salon: string;
  city: string;
  service: string;
  goal: GbpGoal;
  seed?: number;
}

/** Three copy-ready GBP posts for the chosen goal. */
export function buildGbpPosts(input: GbpPostInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const city = clean(input.city, 40);
  const service = clean(input.service, 60) || "gel manicures";
  const where = city ? ` in ${city}` : "";
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const banks: Record<GbpGoal, string[]> = {
    "open-slots": [
      `Open chairs this week at ${salon}${where} 💅 We have weekday openings for ${service} — skip the weekend rush and book a time that suits you. Tap Book or call us to grab your spot.`,
      `Looking for ${service}${where} without the Saturday wait? ${salon} has weekday appointments open this week. Book online or call — walk-ins welcome when chairs are free.`,
      `Your next set doesn't have to wait for the weekend. ${salon}${where} has openings this week for ${service}. Tap Book to see times, or call us and we'll fit you in.`,
    ],
    showcase: [
      `Fresh sets, done right ✨ At ${salon}${where}, our ${service} are made to last — clean prep, careful shaping, and colors you'll love for weeks. Tap Book to plan your visit.`,
      `Why clients choose ${salon}${where} for ${service}: a calm salon, honest timing, and nails that still look fresh at your next fill. See our photos and book your chair.`,
      `New favorite alert 💅 ${service} at ${salon}${where} — pick your shade, relax, and leave with a set that turns heads. Tap Book or call to reserve your time.`,
    ],
    seasonal: [
      `New season, new set 🍂 ${salon}${where} is booking ${service} in this season's most-loved shades. Appointments fill fast around holidays — tap Book to save your chair.`,
      `Celebrating something soon? ${salon}${where} has ${service} appointments open for photos, parties, and everything in between. Book early so your nails are ready when you are.`,
      `Treat yourself this season at ${salon}${where} ✨ Fresh ${service}, a relaxing chair, and time that's just yours. Tap Book or call us to plan your visit.`,
    ],
    "new-clients": [
      `New to the area${where ? ` (${city})` : ""}? Welcome to ${salon} 💅 We'd love to be your nail home — start with ${service}, meet our team, and see why neighbors keep coming back. Tap Learn more to plan your first visit.`,
      `First visit to ${salon}${where}? Book ${service}, tell us it's your first time, and we'll walk you through colors and care with zero rush. We can't wait to meet you.`,
      `Searching for a nail salon${where} you can trust? ${salon} welcomes new clients for ${service} — clean tools, kind techs, and honest prices. Tap Learn more or call to book.`,
    ],
  };

  const bank = banks[input.goal];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
