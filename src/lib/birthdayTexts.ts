/**
 * Free birthday text generator (public funnel tool).
 * A birthday is the one day a client already plans to treat herself —
 * salon benchmarks put birthday texts at the top of campaign redemption,
 * sent a few days before (not on the day, when her plans are set) with a
 * small owner-chosen treat instead of a blanket discount. Three moments:
 * the week before, her birthday week, and a warm belated note that still
 * books a chair. Pure templates: no AI cost, no signup, and the treat is
 * enjoyed at the salon — never prepaid, never a gift card to buy.
 */

export const BIRTHDAY_MOMENTS = [
  { value: "week-before", label: "Week before — book her set" },
  { value: "birthday-week", label: "Birthday week — celebrate" },
  { value: "belated", label: "Missed it — belated, still warm" },
] as const;

export type BirthdayMoment = (typeof BIRTHDAY_MOMENTS)[number]["value"];

export function isBirthdayMoment(value: string): value is BirthdayMoment {
  return BIRTHDAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface BirthdayTextInput {
  salon: string;
  /** Optional first name — a named birthday text feels personal, not blasted. */
  clientName?: string;
  /** The owner's own treat, e.g. "a free accent nail" — never invented here. */
  treat?: string;
  /** Two real open times, e.g. "Thu 2pm or Sat 11am" — specificity books. */
  openTimes?: string;
  bookingLink?: string;
  moment: BirthdayMoment;
  seed?: number;
}

/** Three copy-ready birthday texts matched to the moment. */
export function buildBirthdayTexts(input: BirthdayTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const treat = clean(input.treat ?? "", 60);
  const times = clean(input.openTimes ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const gift = treat ? ` ${treat}` : " a little birthday treat from us";
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save your chair.";

  const banks: Record<BirthdayMoment, string[]> = {
    "week-before": [
      `${hi} Your birthday is almost here 🎂 This is ${salon} — we'd love to do your birthday set, with${gift} on us.${when}${book}`,
      `${hi} ${salon} here 💅 Birthday nails hit different. Come celebrate with us this week and enjoy${gift}.${when}${book}`,
      `${hi} Almost birthday time! Everyone at ${salon} wants to pamper you —${gift} with your birthday set.${when} Bring a friend if you like, plus-ones are welcome.${book}`,
    ],
    "birthday-week": [
      `${hi} Happy birthday from all of us at ${salon}! 🎂 Your treat is waiting:${gift} with any set this week.${when}${book}`,
      `${hi} It's your week 💅 ${salon} is celebrating you with${gift}. Pick your favorite set and let us do the rest.${when}${book}`,
      `${hi} Happy birthday! Come sit in our chair and be spoiled —${gift} is yours at ${salon} this week.${when}${book}`,
    ],
    belated: [
      `${hi} We missed your birthday and we're still thinking of you 🎂 ${salon} would love to celebrate late —${gift} is still yours.${when}${book}`,
      `${hi} Belated happy birthday from ${salon}! The celebration isn't over until your nails say so — enjoy${gift} on your next set.${when}${book}`,
      `${hi} A little late, a lot of love 💅 Come in for a belated birthday set at ${salon} and${gift} is on us.${when}${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
