/**
 * Free "standing appointment" text generator (public funnel).
 * Research 26/12/2026: January/February are the slow months
 * (January 2026 salon sales fell 8.3% solo / 11.9% commission vs
 * December, The KIM Report via PBA) and the money lost is visits
 * that never happen; social is full of "nail tech in January"
 * empty-chair reels. Booking software now sells the fix as
 * recurring appointments — regulars keep their favorite slot
 * every 2–12 weeks instead of re-deciding each visit. Polisha's
 * checkout script already books ONE next visit at the chair; the
 * standing chair is the next step: same day, same time, on the
 * client's usual service rhythm, decided once, so slow months
 * inherit a book that is already filled. Winning move: offer it
 * to regulars first (at checkout or by text), confirm the series
 * with a reminder before every visit, and sell the easy exit —
 * move or skip any visit with one reply, no lock-in. Skip the
 * blanket discount: a % cut comes straight out of the owner's
 * share when techs are paid on the original ticket; the perk is
 * the held chair itself. Honest by construction: service,
 * cadence, slot, perk and contact are only ever the owner's own
 * words — blank fields fall back to neutral wording, templates
 * never invent a slot, cadence, price or scarcity, and never
 * suggest a deposit, a prepaid plan, a membership or a gift
 * card (each visit is paid at the salon on the day).
 * Pure templates: no AI cost, no signup.
 */

export const STANDING_MOMENTS = [
  { value: "offer-regular", label: "Text a regular — offer her standing chair" },
  { value: "confirm-series", label: "She said yes — confirm the series + easy exit" },
  { value: "standing-post", label: "Social post — standing chairs open" },
] as const;

export type StandingMoment = (typeof STANDING_MOMENTS)[number]["value"];

export function isStandingMoment(value: string): value is StandingMoment {
  return STANDING_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface StandingInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "gel fill". */
  service?: string;
  /** Rhythm in the owner's words, e.g. "every 3 weeks". */
  cadence?: string;
  /** The standing slot in the owner's words, e.g. "Sat 11am". */
  slot?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail on us". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: StandingMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the standing-appointment moment. */
export function buildStandingTexts(input: StandingInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const cadence = clean(input.cadence ?? "", 60);
  const slot = clean(input.slot ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "your usual set";
  const rhythmLine = cadence ? ` ${cadence}` : " on your usual rhythm";
  const perkLine = perk ? ` And ${perk}.` : "";
  const offerStep = slot
    ? `Want me to hold ${slot}${rhythmLine} as your standing time?`
    : "Want me to hold your usual day and time as your standing spot?";
  const confirmStep = slot
    ? `Your standing chair is set: ${slot}${rhythmLine} at ${salon}.`
    : `Your standing chair is set at ${salon} — same day and time${rhythmLine}.`;
  const postStep = contact
    ? `Message us at ${contact} to claim yours.`
    : "Reply here to claim yours.";
  const easyExit =
    "We will remind you before every visit, and moving or skipping one is a single reply — no lock-in, each visit paid at the salon like always.";

  const banks: Record<StandingMoment, string[]> = {
    "offer-regular": [
      `${hi}you already come back${rhythmLine} for your ${serviceLine}, so let us make it effortless at ${salon}. ${offerStep} Your chair is held before the weekend book fills.${perkLine} ${easyExit} — ${salon}`,
      `${hi}regulars first at ${salon}: ${offerStep} Same chair, same time, ${serviceLine}${rhythmLine} — no more chasing a slot when you are due.${perkLine} ${easyExit} — ${salon}`,
      `${hi}quick idea from ${salon} — turn your ${serviceLine} into a standing chair${rhythmLine}. ${offerStep}${perkLine} ${easyExit} — ${salon}`,
    ],
    "confirm-series": [
      `${hi}done! ${confirmStep} ${easyExit} See you on rhythm. — ${salon}`,
      `${hi}you are all set at ${salon}: ${serviceLine}${rhythmLine}, your chair held every time.${perkLine} ${easyExit} — ${salon}`,
      `${hi}standing chair locked in at ${salon}. ${confirmStep}${perkLine} ${easyExit} — ${salon}`,
    ],
    "standing-post": [
      `Standing chairs are open at ${salon}: same day, same time, on your usual rhythm — your ${serviceLine} chair held before the weekend book fills.${perkLine} Reminder before every visit, move or skip with one reply, no lock-in. ${postStep} — ${salon}`,
      `Regulars, this one is for you: claim a standing chair at ${salon} and never chase a slot when you are due again.${perkLine} Same time${rhythmLine}, reminder before each visit, move one with a single reply, paid at the salon each visit. ${postStep} — ${salon}`,
      `Your chair, held for you: standing appointments at ${salon} for ${serviceLine}${rhythmLine}.${perkLine} We remind you before each visit; life happens, so moving one is a single reply. ${postStep} — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
