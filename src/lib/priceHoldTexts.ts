/**
 * Free "discount request reply" generator (public funnel).
 * Research 29/12/2026: the haggle DM is a daily owner pain —
 * social the same week shows a tech venting that a brand-new
 * client still asked for money off a $55 full set with art
 * already included (Facebook, 28/12/2026), and salon guides
 * updated 12/2026 agree on the reply shape: brief, no
 * apology, same price for everyone, name what is included,
 * and swap a bare price cut for a trade — a simpler set, a
 * quieter chair, first pick of busy-week times, or a
 * low-cost perk. Haggling over percentages teaches the
 * client to haggle every visit, and one client's special
 * price rarely stays with one client. For commission
 * salons the math is sharper: techs are paid on the
 * original service total (splits 5/5, 6/4, 62/38), so
 * every discount dollar comes entirely out of the owner's
 * share — holding the price while keeping the client is
 * pure margin. Distinct from the price-inquiry tool (the
 * first quote) and the price-increase tool (announcing a
 * new menu): this is the pushback after the quote. Honest
 * by construction: service, what is included, the simpler
 * option and the perk are only the owner's own choices —
 * blanks stay neutral, templates never invent a price,
 * inclusion, day or time, never match a competitor, and
 * never suggest a deposit, prepayment, membership or gift
 * card. Pure templates: no AI cost, no signup.
 */

export const PRICE_HOLD_MOMENTS = [
  { value: "cheaper-elsewhere", label: "Cheaper elsewhere — hold the price" },
  { value: "regular-asks", label: "Regular or friend asks — first pick instead" },
  { value: "budget-tight", label: "Budget is tight — simpler set, door open" },
] as const;

export type PriceHoldMoment = (typeof PRICE_HOLD_MOMENTS)[number]["value"];

export function isPriceHoldMoment(value: string): value is PriceHoldMoment {
  return PRICE_HOLD_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface PriceHoldInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen service. Blank = "that set". */
  servicePlan?: string;
  /** Owner-chosen what-is-included phrase. Blank = none claimed. */
  includedPlan?: string;
  /** Owner-chosen simpler alternative. Blank = none offered. */
  simplerPlan?: string;
  /** Owner-chosen low-cost perk. Blank = none. */
  perkPlan?: string;
  /** Two real openings. Blank = neutral. */
  times?: string;
  contact?: string;
  moment: PriceHoldMoment;
  seed?: number;
}

/** Three copy-ready price-hold replies matched to the moment. */
export function buildPriceHoldTexts(input: PriceHoldInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const servicePlan = clean(input.servicePlan ?? "", 100);
  const includedPlan = clean(input.includedPlan ?? "", 160);
  const simplerPlan = clean(input.simplerPlan ?? "", 140);
  const perkPlan = clean(input.perkPlan ?? "", 140);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = servicePlan || "that set";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const includedLine = includedPlan ? ` ${includedPlan.charAt(0).toUpperCase()}${includedPlan.slice(1)}.` : "";
  const simplerLine = simplerPlan
    ? ` If a smaller ticket helps, we can do ${simplerPlan} instead — same care, simpler set.`
    : "";
  const perkLine = perkPlan ? ` What I can add is ${perkPlan}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choice =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and the chair is yours.`
      : `Reply with a day that suits you and we will hold a chair.`;

  const banks: Record<PriceHoldMoment, string[]> = {
    "cheaper-elsewhere": [
      `${hi}thanks for asking — I keep the same price for every client, so I can't match another salon's price on ${svc}.${includedLine}${simplerLine} ${choice} — ${salon}${reachLine}`,
      `${hi}I understand prices vary from salon to salon. Ours for ${svc} is the same price for everyone, and I would love to do it for you.${includedLine}${simplerLine} ${choice}${reachLine}`,
      `${hi}fair question. The price for ${svc} is our standard price for every guest, so it stays as quoted.${includedLine}${perkLine} ${choice} Hope to see you in the chair.${reachLine}`,
    ],
    "regular-asks": [
      `${hi}you are one of our favorite regulars, and that is exactly why the price stays the same for everyone — it keeps things fair for guests like you. What regulars do get is first pick of busy-week chairs, and I will message you before we post them.${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}thank you for coming to us again and again. I don't do special prices for friends or regulars, because I would have to rank everyone I love — but you always hear about open chairs first.${perkLine} ${choice}${reachLine}`,
      `${hi}I wish I could, and I mean that. The same price for every client is how we keep ${svc} at the quality you come back for.${includedLine}${perkLine} ${choice} Thank you for being a regular.${reachLine}`,
    ],
    "budget-tight": [
      `${hi}no pressure at all — the price for ${svc} stays the same for everyone, and I never want a set to stretch your budget.${simplerLine} Whenever the timing is right, the chair is here. ${choice} — ${salon}${reachLine}`,
      `${hi}I hear you. I can't move the price on ${svc}, but I can change the set to fit the budget.${simplerLine} ${choice} And if now is not the moment, we will be here when it is.${reachLine}`,
      `${hi}thanks for telling me honestly. Our price is the same for every guest, so instead of cutting it, let's pick the version that fits.${simplerLine}${perkLine} ${choice}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
