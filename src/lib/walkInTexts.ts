/**
 * Free "walk-in wait" generator (public funnel).
 * Research 27/12/2026: the cheapest client is the one already
 * standing at the counter. Demand clusters on a few days and hours
 * (Saturday packed, Tuesday 1pm half empty), gaps inside busy days
 * and unfilled cancellations leak more than no-shows, and a walk-in
 * told "about 40 minutes" with no other option simply walks to the
 * next salon on Google — and may become their regular (picshaw
 * 2026 bookings guide; Zenoti 2025 benchmarks via salon guides:
 * 16% cancellation rate, top salons rebook 69% before the client
 * leaves vs 40% average). Missed-call text-back saves the phone
 * leak; this saves the door leak. Winning move: quote the wait
 * honestly, take her number for one text only, let her run an
 * errand nearby, text the moment a chair opens, and if today
 * never opens, book tomorrow in the same thread instead of losing
 * her. Honest by construction: wait, hold time, service and
 * tomorrow's times are only ever the owner's own choices — blank
 * fields fall back to neutral wording, templates never invent a
 * wait, a hold, a slot or a price, promise exactly one text to the
 * number she gave for this, and never suggest a deposit,
 * prepayment, membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const WALKIN_MOMENTS = [
  { value: "counter", label: "At the counter (wait is long)" },
  { value: "chair-open", label: "Text when a chair opens" },
  { value: "tomorrow", label: "Didn't get in today — book tomorrow" },
] as const;

export type WalkInMoment = (typeof WALKIN_MOMENTS)[number]["value"];

export function isWalkInMoment(value: string): value is WalkInMoment {
  return WALKIN_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface WalkInInput {
  salon: string;
  /** Client's first name, only for the texts. */
  clientName?: string;
  /** Service she asked for, e.g. "gel fill". Blank = neutral. */
  service?: string;
  /** Owner's honest wait, e.g. "about 30 minutes". Blank = no wait stated. */
  waitTime?: string;
  /** How long the opened chair is held, e.g. "10 minutes". Blank = no hold. */
  holdFor?: string;
  /** Tomorrow's real times, e.g. "tomorrow 10am or 2pm". Blank = reply. */
  openTimes?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: WalkInMoment;
  seed?: number;
}

/** Three copy-ready walk-in wait texts matched to the moment. */
export function buildWalkInTexts(input: WalkInInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const waitTime = clean(input.waitTime ?? "", 40);
  const holdFor = clean(input.holdFor ?? "", 40);
  const openTimes = clean(input.openTimes ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const forLine = service ? `for a ${service}` : "for nails";
  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const waitLine = waitTime
    ? `the wait right now is ${waitTime}`
    : "there is a little wait right now";
  const holdLine = holdFor
    ? `We can hold the chair for ${holdFor} — reply YES and it is yours`
    : "Reply YES and we will keep it for you while you head back";
  const tomorrowLine = openTimes
    ? `would ${openTimes} work for you? Reply with the one you like and it is booked`
    : "reply with a time that suits you tomorrow and we will book you in properly";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<WalkInMoment, string[]> = {
    counter: [
      `Welcome to ${salon}! I want to be honest with you: ${waitLine} ${forLine}. You do not have to sit here — leave me your number and I will text you once, the moment a chair opens. Run an errand nearby and come back when you hear from us. One text only, nothing else.`,
      `Thanks for coming in to ${salon}. ${waitLine.charAt(0).toUpperCase()}${waitLine.slice(1)} ${forLine}, and I would rather tell you straight than keep you guessing. Want me to text you when a chair opens? One text, that is it — go grab a coffee and we will call you back in.`,
      `Hi, welcome in! ${waitLine.charAt(0).toUpperCase()}${waitLine.slice(1)} ${forLine} at ${salon}. Two easy options: wait with us, or leave your number and I will send one text when your chair is ready so you can use the time nearby. Which suits you better?`,
    ],
    "chair-open": [
      `${hi}good news from ${salon} — a chair just opened ${forLine}. ${holdLine}. See you in a few minutes!${reachLine}`,
      `${hi}it is ${salon} — your chair is ready ${forLine}, sooner than the wait we quoted. ${holdLine}. Come on back whenever you are nearby.${reachLine}`,
      `${hi}quick text from ${salon}, the one we promised: a chair opened ${forLine}. ${holdLine}. No rush beyond that — just reply so we know you are coming.${reachLine}`,
    ],
    tomorrow: [
      `${hi}thank you for stopping by ${salon} today — sorry we could not fit you in ${forLine}. Rather than gamble on another wait, ${tomorrowLine}. Paid at the salon on the day, nothing to pay now. — ${salon}${reachLine}`,
      `${hi}it is ${salon} — today stayed full and I did not want to keep you waiting ${forLine}. Let us lock it in instead: ${tomorrowLine}. — ${salon}${reachLine}`,
      `${hi}thanks for giving ${salon} a try today. We owe you a chair ${forLine} without the wait: ${tomorrowLine}. One reply and you skip the line entirely. — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
