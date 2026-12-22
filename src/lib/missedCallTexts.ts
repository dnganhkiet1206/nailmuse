/**
 * Free missed-call text-back generator (public funnel tool).
 * In a nail salon the people who could answer the phone are mid-service,
 * with a client's hand in theirs — so calls go unanswered and the client
 * books the next salon on Google instead. A short text back within minutes
 * saves that booking without anyone leaving the chair: apologize once, say
 * why, and give her two ways to book (reply here, or the booking link).
 * Pure templates: no AI cost, no signup, no deposit ask.
 */

export const MISSED_CALL_MOMENTS = [
  { value: "just-missed", label: "Just missed her call" },
  { value: "after-hours", label: "She called after hours" },
  { value: "next-morning", label: "Following up next morning" },
] as const;

export type MissedCallMoment = (typeof MISSED_CALL_MOMENTS)[number]["value"];

export function isMissedCallMoment(value: string): value is MissedCallMoment {
  return MISSED_CALL_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface MissedCallTextInput {
  salon: string;
  /** Optional first name when the number is a known regular. */
  clientName?: string;
  /** One real opening to offer, e.g. "today 3:30pm" — specificity books. */
  nextOpening?: string;
  bookingLink?: string;
  moment: MissedCallMoment;
  seed?: number;
}

/** Three copy-ready text-backs matched to when she called. */
export function buildMissedCallTexts(input: MissedCallTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const opening = clean(input.nextOpening ?? "", 40);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const offer = opening
    ? ` We have ${opening} open if that works for you.`
    : "";
  const book = link
    ? ` You can book here anytime: ${link}`
    : " Just reply here with the service and day you want, and I'll take care of it.";

  const banks: Record<MissedCallMoment, string[]> = {
    "just-missed": [
      `${hi} This is ${salon} — sorry we missed your call, we're with clients right now. How can we help?${offer}${book}`,
      `${hi} ${salon} here 💅 We couldn't pick up (hands busy with a set!), but we didn't want to keep you waiting. What were you hoping to book?${offer}${book}`,
      `${hi} Thanks for calling ${salon}! We're mid-appointment, so texting is fastest right now. Tell us the service and day you want and we'll hold your spot.${offer}${book}`,
    ],
    "after-hours": [
      `${hi} This is ${salon} — we're closed for the night, but thanks for calling!${offer}${book} We'll confirm first thing in the morning.`,
      `${hi} ${salon} here. Sorry we missed you after hours — you're important to us, not a voicemail.${offer}${book}`,
      `${hi} Thanks for calling ${salon} tonight! Our chairs are resting, but booking never sleeps.${offer}${book}`,
    ],
    "next-morning": [
      `${hi} Good morning from ${salon} — following up on your call yesterday. We'd still love to get you in.${offer}${book}`,
      `${hi} This is ${salon}. We saw your call and didn't want it to get lost in a busy day — what can we book for you?${offer}${book}`,
      `${hi} ${salon} here 💅 Still thinking about fresh nails? We have room for you.${offer}${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
