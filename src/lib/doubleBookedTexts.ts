/**
 * Free "double-booked rescue" generator (public funnel).
 * Research 28/12/2026: a double booking is the scheduling
 * mistake owners dread most — two clients, one chair, and the
 * one who feels brushed off is the one who leaves the review
 * and never returns. The rescue that works owns the mistake
 * in one plain sentence (never blames the other client, the
 * app or the front desk), then hands her two real choices
 * instead of a verdict: stay today with another tech or a
 * short honest wait, or take first pick of a priority time —
 * reply 1 or 2, so she decides in one tap. Caught before she
 * arrives, the text saves her the trip; caught at the door,
 * the same honesty plus a small thank-you keeps her in the
 * salon; afterwards, one make-it-right text that holds her
 * next chair turns the salon's worst day into proof it takes
 * care of people. Honest by construction: the other tech,
 * both times and any perk are only the owner's own choices —
 * blanks stay neutral, templates never invent a name, a time
 * or a price, and never suggest a deposit, prepayment,
 * membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const DOUBLE_BOOKED_MOMENTS = [
  { value: "caught-early", label: "Caught it before she arrives — two choices" },
  { value: "at-the-door", label: "Both clients here now — honest fix" },
  { value: "make-it-right", label: "After — thank her, hold her next chair" },
] as const;

export type DoubleBookedMoment =
  (typeof DOUBLE_BOOKED_MOMENTS)[number]["value"];

export function isDoubleBookedMoment(
  value: string,
): value is DoubleBookedMoment {
  return DOUBLE_BOOKED_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface DoubleBookedInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** Her booked time, e.g. "today 3pm". Blank = neutral. */
  appointment?: string;
  /** Another tech who can take her today, owner's own name. Blank = neutral. */
  altTech?: string;
  /** A real priority time held for her first. Blank = neutral. */
  priorityTime?: string;
  /** Small thank-you the owner chose, e.g. "a free paraffin dip on us". Blank = none. */
  perk?: string;
  contact?: string;
  moment: DoubleBookedMoment;
  seed?: number;
}

/** Three copy-ready double-booked rescue texts matched to the moment. */
export function buildDoubleBookedTexts(
  input: DoubleBookedInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const appointment = clean(input.appointment ?? "", 60);
  const altTech = clean(input.altTech ?? "", 40);
  const priorityTime = clean(input.priorityTime ?? "", 60);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const bookedLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const stayLine = altTech
    ? `keep your time today with ${altTech}, who we trust completely`
    : "keep your time today with another of our techs, who we trust completely";
  const priorityLine = priorityTime
    ? `take first pick instead: ${priorityTime} is held for you before anyone else`
    : "take first pick of our next openings instead, held for you before anyone else";
  const choiceLine = `Reply 1 to ${stayLine}, or 2 to ${priorityLine} — whichever suits your day better.`;
  const perkLine = perk ? ` And ${perk}, with our thanks.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<DoubleBookedMoment, string[]> = {
    "caught-early": [
      `${hi}this is ${salon}, and we owe you an honest heads-up before you head out: we made a scheduling mistake on ${bookedLine} and double-booked the chair. That is on us, not you. ${choiceLine} So sorry for the shuffle. — ${salon}${reachLine}`,
      `${hi}${salon} here, owning a mistake early: ${bookedLine} was double-booked on our end. Rather than have you arrive to a wait, here are two real options. ${choiceLine} Thank you for understanding.${perkLine}${reachLine}`,
      `${hi}it's ${salon}. Full transparency: we double-booked ${bookedLine}, and we would rather tell you now than surprise you at the door. ${choiceLine} Either way, we will take great care of you.${reachLine}`,
    ],
    "at-the-door": [
      `${hi}this is ${salon} — thank you for being here, and we are so sorry: we double-booked ${bookedLine} and that is entirely our mistake. ${choiceLine} We will make today right either way.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here. You did everything right; our book did not — ${bookedLine} was double-booked, and we are sorry for our mistake. Here is the honest fix: ${choiceLine} Thank you for your patience with us.${reachLine}`,
      `${hi}it's ${salon}, and we will not pretend otherwise: we double-booked ${bookedLine}, and we are sorry — that mistake is ours. Your time matters, so the choice is yours. ${choiceLine} We are grateful you came in.${perkLine}${reachLine}`,
    ],
    "make-it-right": [
      `${hi}this is ${salon} — thank you again for your grace with our scheduling mistake. Clients like you are why this salon works. We would love to make your next ${svc} the smooth one: reply with a day that suits you and your chair gets first pick.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here, closing the loop: sorry again for the double booking, and thank you for being so kind about it. Your next chair is easy to lock in — reply with a day and we will hold your ${svc} before anyone else books it.${perkLine}${reachLine}`,
      `${hi}it's ${salon}. We have not forgotten that we double-booked you, and we would love the chance to do it right. Want us to hold your next ${svc} at first pick of the book? One reply with a day is all it takes.${perkLine}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
