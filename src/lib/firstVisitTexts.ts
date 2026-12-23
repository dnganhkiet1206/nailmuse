/**
 * Free first-visit follow-up text generator (public funnel tool).
 * The first visit is the leakiest moment in a salon: industry retention
 * data puts second-visit return around 45% at an average salon vs ~70%
 * at top performers, and a client who comes back twice usually becomes
 * a regular. The fix is a short chain, not a discount: a warm thank-you
 * with a care check the day after (catches a chip or a worry before it
 * becomes a bad review), a second-visit nudge with two real times when
 * the service cycle comes due, and a no-guilt hello if she goes quiet.
 * Pure templates: no AI cost, no signup, nothing invented — the service
 * and times are the owner's own words, and she always pays at the salon.
 */

export const FIRST_VISIT_MOMENTS = [
  { value: "day-after", label: "Day after — thank her, check in" },
  { value: "second-visit", label: "Cycle due — book visit two" },
  { value: "gone-quiet", label: "Gone quiet — warm hello" },
] as const;

export type FirstVisitMoment = (typeof FIRST_VISIT_MOMENTS)[number]["value"];

export function isFirstVisitMoment(value: string): value is FirstVisitMoment {
  return FIRST_VISIT_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface FirstVisitTextInput {
  salon: string;
  /** Optional first name — a named text feels personal, not blasted. */
  clientName?: string;
  /** What she had done, in the owner's words, e.g. "gel manicure". */
  service?: string;
  /** Two real open times, e.g. "Thu 2pm or Sat 11am" — specificity books. */
  openTimes?: string;
  bookingLink?: string;
  moment: FirstVisitMoment;
  seed?: number;
}

/** Three copy-ready first-visit follow-up texts matched to the moment. */
export function buildFirstVisitTexts(input: FirstVisitTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const service = clean(input.service ?? "", 60);
  const times = clean(input.openTimes ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const did = service ? ` your ${service}` : " your nails";
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save your chair.";

  const banks: Record<FirstVisitMoment, string[]> = {
    "day-after": [
      `${hi} This is ${salon} — thank you for trusting us with${did} yesterday 💅 How is everything holding up? If anything feels off, just reply here and tell us.`,
      `${hi} ${salon} here — thank you again for yesterday, we loved meeting you! Quick check-in: how are${did} feeling today? Questions about care, just reply — we're happy to help.`,
      `${hi} Thank you for your first visit to ${salon} 💅 We hope you're loving${did}. Anything you need in the next few days, reply here and we'll take care of you.`,
    ],
    "second-visit": [
      `${hi} ${salon} here 💅 It's about time for a refresh on${did} — we'd love to see you again.${when}${book}`,
      `${hi} Hope${did} treated you well! Ready for your next set at ${salon}?${when} Pick the one that suits you.${book}`,
      `${hi} Your chair at ${salon} misses you 💅 When you're ready for a refresh, we'd love to do${did} again.${when}${book}`,
    ],
    "gone-quiet": [
      `${hi} ${salon} here — we were just thinking of you and hope you're doing well 💅 No rush at all, but whenever you are ready to refresh${did}, your chair is here.${when}${book}`,
      `${hi} It's been a little while since we did${did} at ${salon}. We'd love to welcome you back whenever the timing is right.${when}${book}`,
      `${hi} Hope life is treating you well! Whenever you are ready to refresh${did}, ${salon} would be happy to see you again.${when}${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
