/**
 * Free "your nail tech is leaving" text generator (public funnel tool).
 * Research 23/12/2026: nail clients book the person, not the salon —
 * when a tech leaves, her regulars tend to follow her or simply drift,
 * and one departure can take half a book with it (industry example:
 * a tech doing $6,000/month who takes half her clients costs the
 * salon about $36,000 a year). Owners lose the book by saying nothing:
 * the tech texts her clients first, the salon never does. What keeps
 * clients is speed and warmth — regulars hear it from the salon
 * promptly, the departing tech is wished well (never badmouthed),
 * the client's colors/shapes/preferences stay saved at the salon,
 * a named replacement is introduced with a real strength, and the
 * next visit is offered with two real openings. One gentle follow-up
 * for clients who go quiet, then stop.
 * Honest by construction: names, strengths, openings and any welcome
 * perk are only ever the owner's own words — blank fields fall back
 * to neutral wording, templates never invent a person, a time or a
 * discount, never say where the tech went, and never suggest a
 * deposit, package, gift card or prepayment (Polisha never takes
 * salon-client money up front).
 * Pure templates: no AI cost, no signup.
 */

export const TECH_CHANGE_MOMENTS = [
  { value: "tell-regulars", label: "Tell her regulars first" },
  { value: "meet-new-tech", label: "Introduce the new tech" },
  { value: "quiet-followup", label: "One gentle follow-up" },
] as const;

export type TechChangeMoment = (typeof TECH_CHANGE_MOMENTS)[number]["value"];

export function isTechChangeMoment(value: string): value is TechChangeMoment {
  return TECH_CHANGE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TechChangeInput {
  salon: string;
  /** Departing tech's name in the owner's words — never invented. */
  leavingTech?: string;
  /** Replacement tech's name in the owner's words — never invented. */
  newTech?: string;
  /** One real strength, e.g. "gentle with sensitive cuticles, loves French". */
  newTechStrength?: string;
  /** Two real openings in the owner's words, e.g. "Thu 2pm or Sat 11am". */
  openings?: string;
  /** Small welcome perk in the owner's words, e.g. "a free accent nail". */
  welcomePerk?: string;
  /** Owner confirms client colors/shapes/preferences are saved at the salon. */
  notesSaved?: boolean;
  /** How to book, e.g. a booking link or phone number. */
  contact?: string;
  moment: TechChangeMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the moment. */
export function buildTechChangeTexts(input: TechChangeInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const leaving = clean(input.leavingTech ?? "", 40);
  const replacement = clean(input.newTech ?? "", 40);
  const strength = clean(input.newTechStrength ?? "", 120);
  const openings = clean(input.openings ?? "", 80);
  const perk = clean(input.welcomePerk ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const leavingName = leaving || "your technician";
  const leavingCap = leaving || "Your technician";
  const newName = replacement || "another member of our team";
  const strengthLine = strength
    ? ` ${replacement || "They"} ${replacement ? "is" : "are"} ${strength}.`
    : "";
  const notesLine = input.notesSaved
    ? "Your colors, shapes and preferences are saved here, so your next set starts exactly where you left off. "
    : "";
  const perkLine = perk ? `As a welcome, ${perk} is on us at that visit. ` : "";
  const bookLine = openings
    ? `We have ${openings} open — reply and we will save one for you.`
    : contact
      ? `Book your next visit here: ${contact}`
      : "Reply here and we will find a time that suits you.";

  const banks: Record<TechChangeMoment, string[]> = {
    "tell-regulars": [
      `Hi, this is ${salon} — we wanted you to hear this from us first. ${leavingCap} has moved on, and we wish ${leaving ? "her" : "them"} all the best. You are still very much our client: ${notesLine}${newName} would love to take care of you next.${strengthLine} ${perkLine}${bookLine}`,
      `A quick note from ${salon}: ${leavingName} is no longer with us, and we are grateful for everything ${leaving ? "she" : "they"} did here. Nothing about your visits has to change — ${notesLine}next time, ask for ${newName}.${strengthLine} ${perkLine}${bookLine}`,
      `Hi from ${salon}. ${leavingCap} has moved on to a new chapter, with our thanks and best wishes. We would love to keep seeing you: ${notesLine}${newName} is ready to look after you.${strengthLine} ${perkLine}${bookLine}`,
    ],
    "meet-new-tech": [
      `Meet ${newName} at ${salon}.${strengthLine} ${notesLine}Your first visit together is a great time to show ${replacement ? replacement : "them"} exactly how you like your nails. ${perkLine}${bookLine}`,
      `We would love to introduce ${newName}, who is taking care of ${leavingName}'s clients at ${salon}.${strengthLine} ${notesLine}${perkLine}${bookLine}`,
      `New face, same chair at ${salon}: ${newName} is here for your next set.${strengthLine} ${notesLine}Tell ${replacement ? replacement : "them"} your usual, or try something new. ${perkLine}${bookLine}`,
    ],
    "quiet-followup": [
      `Hi, it is ${salon} — just checking in. We know a change of technician is a change, and there is no pressure at all. ${notesLine}Whenever you are ready, ${newName} would be glad to see you.${strengthLine} ${perkLine}${bookLine}`,
      `Thinking of you at ${salon}. Since ${leavingName} moved on we have missed seeing you, and your chair is here whenever it suits you. ${notesLine}${newName} can pick up right where you left off. ${perkLine}${bookLine}`,
      `One last gentle note from ${salon}: no rush and no obligation — if you would like to come back, ${newName} would love to take care of you.${strengthLine} ${notesLine}${perkLine}${bookLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
