/**
 * Free January rebooking text generator (public funnel tool).
 * January is the slow month salons win or lose in December: pre-book
 * holiday clients before they leave the chair, message overdue regulars
 * personally, and invite quiet-weekday regulars. Two specific times
 * beat a blanket discount every time. Pure templates: no AI cost,
 * no signup, copy-ready in one tap.
 */

export const JANUARY_SEGMENTS = [
  { value: "december-client", label: "December client — pre-book January" },
  { value: "overdue-regular", label: "Regular who is overdue" },
  { value: "quiet-weekday", label: "Quiet weekday regular" },
] as const;

export type JanuarySegment = (typeof JANUARY_SEGMENTS)[number]["value"];

export function isJanuarySegment(value: string): value is JanuarySegment {
  return JANUARY_SEGMENTS.some((segment) => segment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface JanuaryTextInput {
  salon: string;
  service: string;
  /** Two real openings, e.g. "Thu Jan 8 at 10am" — specificity is the point. */
  timeA: string;
  timeB: string;
  bookingLink?: string;
  segment: JanuarySegment;
  seed?: number;
}

/** Three copy-ready rebooking texts for the chosen client segment. */
export function buildJanuaryTexts(input: JanuaryTextInput): string[] {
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

  const banks: Record<JanuarySegment, string[]> = {
    "december-client": [
      `Hi! Thanks for coming to ${salon} this month 💅 Your ${service} will be ready for a refresh in January — want me to hold ${times} for you before the good times go?${book}`,
      `Loved seeing you at ${salon}! January fills up with everyone refreshing their holiday sets, so I'm saving regulars first pick: ${times} for your next ${service}. Want one?${book}`,
      `Quick one from ${salon}: your next ${service} lands right in our busy January refresh weeks. I can hold ${times} — just reply with the one you like and it's yours.`,
    ],
    "overdue-regular": [
      `Hi! It's ${salon} — we've been thinking of you and your chair misses you 💅 Ready for a fresh ${service}? I have ${times} open this week.${book}`,
      `Hello from ${salon}! No rush at all, but if your nails are ready for a refresh, I saved ${times} for regulars' ${service} appointments. Want me to put your name on one?`,
      `Hi there, ${salon} here. January is perfect for a quiet, unhurried ${service} — no holiday crowds. ${times} are open if you'd like one.${book}`,
    ],
    "quiet-weekday": [
      `Hi! ${salon} here 💅 January weekdays are our calmest chairs of the year — perfect for an unhurried ${service}. I have ${times} open.${book}`,
      `Hello from ${salon}! If you love a quiet salon, January weekday mornings are made for you. Want ${times} for your ${service}?`,
      `Hi there, ${salon} here. No holiday crowds, just a relaxed ${service} and a warm drink. Shall I hold ${times} for you?${book}`,
    ],
  };

  const bank = banks[input.segment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
