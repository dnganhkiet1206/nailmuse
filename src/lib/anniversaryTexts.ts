/**
 * Free "salon anniversary thank-you" text generator (public funnel).
 * Research 29/12/2026: an anniversary is one of the few genuine
 * reasons to contact every client a salon has ever served without
 * sounding like another sales message (salon anniversary guides,
 * 11/2026). The formula that works is layered, not a sale: story
 * first, regulars hear a week before the public, then the clients
 * who went quiet get the softest possible reason to return, and
 * only then does it go public — by then the first chairs are
 * already taken, which is the best advertisement. The biggest
 * mistake is a blanket discount: a week of slashed prices fills
 * seven days, teaches clients to wait for the next sale, and for
 * commission salons every discount dollar comes entirely out of
 * the owner's share while techs are paid on the original service
 * total (splits 5/5, 6/4, 62/38). One signature service in quiet
 * weekday slots plus a low-cost thank-you perk fills the same
 * chairs at full price. Distinct from grand opening (a new salon),
 * birthday (the client's day) and win-back (a lapsed-client
 * rescue with no occasion): this is the salon's own milestone
 * used to thank regulars, reopen quiet clients and fill quiet
 * slots. Honest by construction: years, celebration window,
 * service and perk are only the owner's own choices — blanks stay
 * neutral, templates never invent a year count, date, time or
 * price, and never suggest a deposit, prepayment, membership or
 * gift card. Pure templates: no AI cost, no signup.
 */

export const ANNIVERSARY_MOMENTS = [
  { value: "regulars-first", label: "Regulars first — before we post it" },
  { value: "quiet-clients", label: "Quiet clients — softest reason to return" },
  { value: "last-chairs", label: "Last chairs — bring a friend" },
] as const;

export type AnniversaryMoment = (typeof ANNIVERSARY_MOMENTS)[number]["value"];

export function isAnniversaryMoment(value: string): value is AnniversaryMoment {
  return ANNIVERSARY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface AnniversaryInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen milestone phrase, e.g. "three years". Blank = neutral. */
  yearsPlan?: string;
  /** Owner-chosen celebration window. Blank = none claimed. */
  windowPlan?: string;
  /** Owner-chosen signature service. Blank = "your usual set". */
  servicePlan?: string;
  /** Owner-chosen low-cost thank-you perk. Blank = none. */
  perkPlan?: string;
  /** Two real openings. Blank = neutral. */
  times?: string;
  contact?: string;
  moment: AnniversaryMoment;
  seed?: number;
}

/** Three copy-ready anniversary thank-you texts matched to the moment. */
export function buildAnniversaryTexts(input: AnniversaryInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const yearsPlan = clean(input.yearsPlan ?? "", 60);
  const windowPlan = clean(input.windowPlan ?? "", 80);
  const servicePlan = clean(input.servicePlan ?? "", 100);
  const perkPlan = clean(input.perkPlan ?? "", 140);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const milestone = yearsPlan
    ? `we are celebrating ${yearsPlan} at ${salon}`
    : `we are celebrating our anniversary at ${salon}`;
  const windowLine = windowPlan ? ` ${windowPlan.charAt(0).toUpperCase()}${windowPlan.slice(1)}.` : "";
  const svc = servicePlan || "your usual set";
  const perkLine = perkPlan ? ` Our thank-you: ${perkPlan}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const choice =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and the chair is yours.`
      : `Reply with a day that suits you and we will hold a chair.`;

  const banks: Record<AnniversaryMoment, string[]> = {
    "regulars-first": [
      `${hi}${milestone} — and clients like you are the reason we are still here. Regulars hear first, before we post it anywhere.${windowLine}${perkLine} Want first pick for ${svc}? ${choice} — ${salon}${reachLine}`,
      `${hi}thank you for being part of our story: ${milestone}, and we wanted our regulars to know before anyone else.${windowLine}${perkLine} ${choice} We would love to celebrate with you in the chair.${reachLine}`,
      `${hi}quick note before this goes public — ${milestone}. You have supported us again and again, so the first anniversary chairs are yours to pick from.${windowLine}${perkLine} ${choice}${reachLine}`,
    ],
    "quiet-clients": [
      `${hi}it has been a while, and we have missed you. ${milestone.charAt(0).toUpperCase()}${milestone.slice(1)}, and it felt like the perfect reason to say thank you for every visit.${windowLine}${perkLine} If ${svc} sounds good again, ${choice.charAt(0).toLowerCase()}${choice.slice(1)} — ${salon}${reachLine}`,
      `${hi}no pressure at all — just a hello from ${salon}. ${milestone.charAt(0).toUpperCase()}${milestone.slice(1)}, and clients who trusted us along the way are who we are thanking.${windowLine}${perkLine} ${choice} We would love to see you again.${reachLine}`,
      `${hi}we were thinking of you while planning this: ${milestone}. Thank you for being part of it, whenever you last sat with us.${windowLine}${perkLine} Whenever the timing feels right, ${choice.charAt(0).toLowerCase()}${choice.slice(1)}${reachLine}`,
    ],
    "last-chairs": [
      `${hi}${milestone}, and the last anniversary chairs are open.${windowLine}${perkLine} Bring a friend and sit side by side, or keep the hour all to yourself — ${choice.charAt(0).toLowerCase()}${choice.slice(1)} — ${salon}${reachLine}`,
      `${hi}our regulars have had first pick, and now it is open to everyone: ${milestone}.${windowLine}${perkLine} Two chairs side by side for you and a friend, or one quiet hour for ${svc}. ${choice}${reachLine}`,
      `${hi}still a few anniversary chairs left — ${milestone}, and thank you to everyone who has filled them so far.${windowLine}${perkLine} Come celebrate with us, bring someone you like, and let us look after you both. ${choice}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
