/**
 * Free Valentine's pre-book text generator (public funnel tool).
 * February is still slow-season, but Valentine's week is a real deadline:
 * regulars book first, friends book together (Galentine's), and a
 * March refresh booked at the chair fills the next slow stretch. Two specific times and an honest
 * deadline beat a blanket discount. Pure templates: no AI cost, no signup.
 */

export const VALENTINE_SEGMENTS = [
  { value: "regular-first-pick", label: "Regular — first pick before Feb 14" },
  { value: "bring-a-friend", label: "Bring a friend / Galentine's" },
  { value: "treat-yourself", label: "Treat yourself" },
] as const;

export type ValentineSegment = (typeof VALENTINE_SEGMENTS)[number]["value"];

export function isValentineSegment(value: string): value is ValentineSegment {
  return VALENTINE_SEGMENTS.some((segment) => segment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ValentineTextInput {
  salon: string;
  service: string;
  /** Two real openings, e.g. "Tue Feb 10 at 10am" — specificity is the point. */
  timeA: string;
  timeB: string;
  bookingLink?: string;
  segment: ValentineSegment;
  seed?: number;
}

/** Three copy-ready Valentine's pre-book texts for the chosen segment. */
export function buildValentineTexts(input: ValentineTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const service = clean(input.service, 60) || "gel manicure";
  const timeA = clean(input.timeA, 40);
  const timeB = clean(input.timeB, 40);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const times =
    timeA && timeB
      ? `${timeA} or ${timeB}`
      : timeA || timeB || "a quiet weekday morning";
  const book = link ? ` Book here: ${link}` : " Reply and I'll hold it for you.";

  const banks: Record<ValentineSegment, string[]> = {
    "regular-first-pick": [
      `Hi! ${salon} here 💅 Valentine's week is our busiest of the slow season, so regulars get first pick: ${times} for your ${service}. Want me to hold one before I post them?${book}`,
      `Hello from ${salon}! If a fresh ${service} is on your Valentine's list, I saved ${times} for regulars first. Just reply with the one you like and it's yours.`,
      `Quick one from ${salon}: the week of Feb 14 fills first every year. I can hold ${times} for your ${service} — no rush to decide today, just don't leave it to the last week.${book}`,
    ],
    "bring-a-friend": [
      `Hi! ${salon} here 💅 Galentine's idea: book a ${service} with your favorite person and make it a date. I have ${times} open for two chairs side by side.${book}`,
      `Hello from ${salon}! Valentine's doesn't need a Valentine — bring a friend, pick your ${service} sets together. ${times} are open if you two want them.`,
      `Hi there, ${salon} here. Two chairs, two fresh ${service} appointments, one good catch-up: ${times} are open this Valentine's season. Want me to hold both?${book}`,
    ],
    "treat-yourself": [
      `Hi! ${salon} here 💅 Valentine's week is not only for couples — a fresh ${service} just for you counts. I have ${times} open.${book}`,
      `Hello from ${salon}! Treat yourself before Feb 14: quiet chairs, pretty sets, no occasion needed. Want ${times} for your ${service}?`,
      `Hi there, ${salon} here. Self-love looks good on you — shall I hold ${times} for a ${service} this Valentine's season?${book}`,
    ],
  };

  const bank = banks[input.segment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
