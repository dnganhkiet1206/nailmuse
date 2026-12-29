/**
 * Free "new nail tech welcome" generator (public funnel).
 * Research 28/12/2026: a new hire's empty book is the quiet
 * cost of hiring — guides (Rezzy, updated ~11/2026; Zyna
 * 12/2026; Kalanto 12/2026) agree the announcement only works
 * once she is actually bookable, names her and what she does
 * best, says when her book opens, and ends in one booking
 * step; regulars hear first (waitlist, earlier-slot askers,
 * clients of the fully-booked tech), a short warm intro
 * beats a long bio, and a low-cost perk beats a discount
 * that trains clients to value her at half price. One
 * reminder a week later only if gaps remain. Distinct from
 * hiring (recruiting her), tech departure (she left) and
 * tech vacation (she is away): a new chair that must fill
 * in its first two weeks or the owner pays for empty hours.
 * Honest by construction: her name, specialty, start and
 * perk are only the owner's own choices — blanks stay
 * neutral, templates never invent a person, credential,
 * day, time or price, and never suggest a deposit,
 * prepayment, membership or gift card. Pure templates:
 * no AI cost, no signup.
 */

export const NEW_TECH_MOMENTS = [
  { value: "meet-her", label: "Meet her — regulars hear first" },
  { value: "specialty", label: "Her specialty — matched to her client" },
  { value: "openings", label: "Openings left — one gentle reminder" },
] as const;

export type NewTechMoment = (typeof NEW_TECH_MOMENTS)[number]["value"];

export function isNewTechMoment(value: string): value is NewTechMoment {
  return NEW_TECH_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NewTechInput {
  salon: string;
  clientName?: string;
  /** New tech's first name (identity). Blank = "our new tech". */
  techName?: string;
  /** Owner-chosen specialty phrase. Blank = none claimed. */
  specialtyPlan?: string;
  /** Owner-chosen book-open phrase. Blank = no date claimed. */
  startPlan?: string;
  /** Owner-chosen low-cost welcome perk. Blank = none. */
  perkPlan?: string;
  service?: string;
  /** Two real openings in her book. Blank = neutral. */
  times?: string;
  contact?: string;
  moment: NewTechMoment;
  seed?: number;
}

/** Three copy-ready new-tech welcome texts matched to the moment. */
export function buildNewTechTexts(input: NewTechInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const techName = clean(input.techName ?? "", 40);
  const specialtyPlan = clean(input.specialtyPlan ?? "", 160);
  const startPlan = clean(input.startPlan ?? "", 140);
  const perkPlan = clean(input.perkPlan ?? "", 140);
  const service = clean(input.service ?? "", 100);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const tech = techName || "our new tech";
  const svc = service || "appointment";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const sentence = (plan: string) =>
    plan ? ` ${plan.charAt(0).toUpperCase()}${plan.slice(1)}.` : "";
  const specialtyLine = sentence(specialtyPlan);
  const startLine = sentence(startPlan);
  const perkLine = perkPlan ? ` Your first visit with ${tech} includes ${perkPlan}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choice =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and your ${svc} chair with ${tech} is held.`
      : `Reply with a day that suits you and we will hold your ${svc} chair with ${tech}.`;

  const banks: Record<NewTechMoment, string[]> = {
    "meet-her": [
      `${hi}it's ${salon} with good news: ${tech} has joined our team, and our regulars are hearing it first.${specialtyLine}${startLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here — a new face we would love you to meet: ${tech}.${specialtyLine}${startLine} The book is open and regulars get first pick of the chairs.${perkLine} ${choice}${reachLine}`,
      `${hi}quick hello from ${salon}: please welcome ${tech} to the team.${specialtyLine}${startLine}${perkLine} ${choice} Thank you for being a regular.${reachLine}`,
    ],
    specialty: [
      `${hi}it's ${salon} — you came to mind the moment ${tech} joined us.${specialtyLine}${startLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here. Knowing the ${svc} you love, we wanted you to hear this first: ${tech} is now with us.${specialtyLine}${startLine}${perkLine} ${choice}${reachLine}`,
      `${hi}small favor from ${salon}: ${tech} just joined the team and the chairs are open.${specialtyLine}${startLine}${perkLine} ${choice} We would love the first weeks to be full of our favorite regulars.${reachLine}`,
    ],
    openings: [
      `${hi}it's ${salon} with a gentle update: ${tech} still has a few chairs open, and regulars get them first.${specialtyLine}${startLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here — ${tech}'s book is filling and a few openings are left.${specialtyLine}${startLine}${perkLine} ${choice}${reachLine}`,
      `${hi}quick note from ${salon}: if your usual chair has been hard to get, ${tech} has room for you.${specialtyLine}${startLine}${perkLine} ${choice} See you soon.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
