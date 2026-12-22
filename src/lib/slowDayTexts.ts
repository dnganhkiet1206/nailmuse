/**
 * Free slow-day text generator (public funnel tool).
 * Every salon has the same quiet block — Tuesday to Thursday, late
 * morning to mid-afternoon — where chairs sit empty while Saturday is
 * booked out. Research (Dec 2026) is consistent: don't slash prices,
 * which trains weekend regulars to wait for the deal. Add a small
 * value perk only inside the quiet window, text the clients who can
 * actually come then, and name two real times. Three moments: the
 * quiet-window perk, the lunch-break express visit, and bring-a-friend
 * (two chairs filled with one text). Pure templates: no AI cost, no
 * signup, the perk is enjoyed in the chair — never prepaid, never a
 * package or gift card to buy, never an invented discount.
 */

export const SLOW_DAY_MOMENTS = [
  { value: "quiet-window", label: "Quiet hours — perk, not a discount" },
  { value: "lunch-break", label: "Lunch break — in and out" },
  { value: "bring-a-friend", label: "Bring a friend — two chairs" },
] as const;

export type SlowDayMoment = (typeof SLOW_DAY_MOMENTS)[number]["value"];

export function isSlowDayMoment(value: string): value is SlowDayMoment {
  return SLOW_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SlowDayTextInput {
  salon: string;
  /** Optional first name — a quiet-hours text should feel hand-picked. */
  clientName?: string;
  /** The owner's own perk, e.g. "a free accent nail" — never invented here. */
  perk?: string;
  /** The quiet window it applies to, e.g. "Tue–Thu 12–3pm". */
  window?: string;
  /** Two real open times, e.g. "Tue 1pm or Wed 12:30pm" — specificity books. */
  openTimes?: string;
  bookingLink?: string;
  moment: SlowDayMoment;
  seed?: number;
}

/** Three copy-ready slow-day texts matched to the moment. */
export function buildSlowDayTexts(input: SlowDayTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const perk = clean(input.perk ?? "", 60);
  const window = clean(input.window ?? "", 40);
  const times = clean(input.openTimes ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const gift = perk ? ` ${perk}` : " a little extra treat from us";
  const during = window ? ` ${window}` : " during our quiet weekday hours";
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save your chair.";

  const banks: Record<SlowDayMoment, string[]> = {
    "quiet-window": [
      `${hi} ${salon} here 💅 Our weekday afternoons are calm and unhurried — come in${during} and enjoy${gift} with your set.${when}${book}`,
      `${hi} A little weekday treat from ${salon}: book${during} and${gift} is on us. Same set, quieter salon, no weekend rush.${when}${book}`,
      `${hi} We saved our calmest hours for you at ${salon} —${during} comes with${gift}. Pick a time that suits your week.${when}${book}`,
    ],
    "lunch-break": [
      `${hi} Lunch-break nails at ${salon} 💅 In and out on your break${during}, with${gift} while you're here.${when}${book}`,
      `${hi} Got a lunch hour free? ${salon} can refresh your set${during} — quick, polished, back to your day, plus${gift}.${when}${book}`,
      `${hi} ${salon} here: our midday chairs are open${during}. Slip in on your break and enjoy${gift} with your refresh.${when}${book}`,
    ],
    "bring-a-friend": [
      `${hi} Girls' weekday at ${salon} 💅 Bring a friend${during} and you both enjoy${gift} — two chairs, side by side.${when}${book}`,
      `${hi} ${salon} here: our quiet hours are perfect for two. Come with a friend${during} and${gift} is on us for both of you.${when}${book}`,
      `${hi} Double the fun at ${salon} — book${during} with a friend and each of you gets${gift}. No weekend crowds, just catch-up time.${when}${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
