/**
 * Free "running behind rescue" generator (public funnel).
 * Research 27/12/2026: sets run over all the time — a removal
 * takes longer than booked, the art gets detailed, the client
 * before arrives late (Adella Pasos, Dec 2026). The delay is
 * not what damages the relationship; the ambush is: a client
 * warned before she leaves home reclaims the time and feels
 * looked after, while a client who discovers the wait in the
 * lobby is the one who leaves the bad review (ChairCal,
 * Aug 2026; CutieCure running-late templates, Nov 2026). The
 * text that works is sent the moment the salon knows, gives a
 * concrete new arrival time instead of only a delay, apologizes
 * once without over-explaining, and — past about 30 minutes —
 * adds a real exit: come later, or move the visit, reply 1
 * or 2. After a wait, one warm thank-you that rebooks the next
 * chair banks the goodwill for the day something really goes
 * wrong. Honest by construction: delay, both times and any
 * thank-you perk are only the owner's own choices — blanks stay
 * neutral, templates never invent minutes, a time or a price,
 * and never suggest a deposit, prepayment, membership or
 * gift card.
 * Pure templates: no AI cost, no signup.
 */

export const RUNNING_BEHIND_MOMENTS = [
  { value: "heads-up", label: "Running a little behind — warn her early" },
  { value: "big-delay", label: "30+ minutes behind — give her the choice" },
  { value: "thank-you", label: "She waited — thank her, rebook the next chair" },
] as const;

export type RunningBehindMoment =
  (typeof RUNNING_BEHIND_MOMENTS)[number]["value"];

export function isRunningBehindMoment(
  value: string,
): value is RunningBehindMoment {
  return RUNNING_BEHIND_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface RunningBehindInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** How far behind, owner's own words, e.g. "about 20 minutes". Blank = neutral. */
  delay?: string;
  /** Her booked time, e.g. "today 3pm". Blank = neutral. */
  appointment?: string;
  /** Concrete new arrival time, e.g. "today 3:20pm". Blank = neutral. */
  newTime?: string;
  /** A real alternative time if she would rather move. Blank = neutral. */
  rebookTime?: string;
  /** Small thank-you the owner chose, e.g. "a free paraffin dip on us". Blank = none. */
  perk?: string;
  contact?: string;
  moment: RunningBehindMoment;
  seed?: number;
}

/** Three copy-ready running-behind rescue texts matched to the moment. */
export function buildRunningBehindTexts(
  input: RunningBehindInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const delay = clean(input.delay ?? "", 60);
  const appointment = clean(input.appointment ?? "", 60);
  const newTime = clean(input.newTime ?? "", 60);
  const rebookTime = clean(input.rebookTime ?? "", 60);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const behindLine = delay
    ? `running ${delay} behind`
    : "running a little behind";
  const bookedLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const arriveLine = newTime
    ? `please come at ${newTime} instead, and you will walk straight into the chair with no wait`
    : "please take your time getting here, and you will walk straight into the chair with no wait";
  const choiceLine = rebookTime
    ? `Reply 1 to come later today, or 2 to move your ${svc} to ${rebookTime} — whichever suits your day better.`
    : `Reply 1 to come later today, or 2 and we will find a better time this week for your ${svc} — whichever suits your day better.`;
  const perkLine = perk ? ` And ${perk}, with our thanks.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<RunningBehindMoment, string[]> = {
    "heads-up": [
      `${hi}this is ${salon} with a quick heads-up: we are ${behindLine} today, so for ${bookedLine}, ${arriveLine}. Sorry for the shuffle — your time matters to us, and we would rather you spend those minutes anywhere but our waiting area. See you soon! — ${salon}${reachLine}`,
      `${hi}${salon} here, before you head out: we are ${behindLine}, so ${arriveLine}. Your ${svc} is still on and your chair is still yours — just a calmer arrival. Thanks for rolling with us.${reachLine}`,
      `${hi}it's ${salon}. Full transparency: today is ${behindLine}, so for ${bookedLine}, ${arriveLine}. One honest text now beats a surprise wait later — we will take great care of you when you are in.${reachLine}`,
    ],
    "big-delay": [
      `${hi}this is ${salon}, and we owe you a real choice: we are ${behindLine} today, and we do not want to waste your afternoon. For ${bookedLine}, ${arriveLine}. Or if that throws off your day, moving is completely fine with us. ${choiceLine} So sorry for the change. — ${salon}${reachLine}`,
      `${hi}${salon} here with an honest update: we are ${behindLine}, so ${arriveLine}. If a later start does not work, we will happily move your ${svc} instead — no stress either way. ${choiceLine}${perkLine}${reachLine}`,
      `${hi}it's ${salon}. We are ${behindLine} and would rather tell you now than have you wait here. ${arriveLine.charAt(0).toUpperCase()}${arriveLine.slice(1)}, or pick a fresh time that fits your day. ${choiceLine} Thank you for understanding.${reachLine}`,
    ],
    "thank-you": [
      `${hi}this is ${salon} — thank you for your patience with us today. Waiting is never the plan, and we are grateful you stayed. We would love to make your next ${svc} the smooth one: reply with a day that suits you and we will hold your chair.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here. Sorry again for the wait today, and thank you for being so kind about it. Your next chair is easy to lock in — reply with a day and we will set up your ${svc} at a time that runs right on schedule.${perkLine}${reachLine}`,
      `${hi}it's ${salon}, closing the loop: thanks for rolling with a slower day. Clients like you are why this salon works. Want us to hold your next ${svc}? One reply with a day is all it takes.${perkLine}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
