/**
 * Free "bridal / group party nail booking" text generator (public
 * funnel tool).
 * Research 23/12/2026: one bridal or bachelorette morning is the
 * biggest single block a nail salon can book — five or six guests
 * with Gel-X/builder sets and pedicures is roughly $300–$900 in one
 * two-hour block, plus a row of local women posting and tagging the
 * salon all weekend. The organizer (usually the maid of honor)
 * messages three to five salons the same evening and books the first
 * one that replies clearly with group capacity, a per-person price
 * and availability; phone tag with a busy front desk is how the
 * booking is lost. What wins is a fast, complete reply: we can host
 * your group side by side, here is the per-person price, here is a
 * host perk instead of discounting every ticket, tell us date +
 * group size + services in one reply. Then a public invite post so
 * the next organizer finds the salon, and a calm week-of
 * confirmation with the final headcount so Saturday chairs are not
 * held for guests who dropped out.
 * Honest by construction: capacity, services, per-person price,
 * host perk and openings are only ever the owner's own words —
 * blank fields fall back to neutral wording (ask for date and group
 * size, price confirmed in the reply), templates never invent a
 * number, a price or a perk, and never suggest a deposit, package,
 * gift card or prepayment: everyone pays at the salon on the day
 * (Polisha never takes salon-client money up front).
 * Pure templates: no AI cost, no signup.
 */

export const BRIDAL_PARTY_MOMENTS = [
  { value: "reply-inquiry", label: "Reply to a party inquiry" },
  { value: "invite-post", label: "Invite groups to book" },
  { value: "confirm-week", label: "Confirm the week of" },
] as const;

export type BridalPartyMoment = (typeof BRIDAL_PARTY_MOMENTS)[number]["value"];

export function isBridalPartyMoment(value: string): value is BridalPartyMoment {
  return BRIDAL_PARTY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface BridalPartyInput {
  salon: string;
  /** Occasion in the owner's words, e.g. "bridal party". */
  occasion?: string;
  /** Capacity in the owner's words, e.g. "up to 8 guests side by side". */
  capacity?: string;
  /** Services in the owner's words, e.g. "Gel-X sets and luxury pedicures". */
  services?: string;
  /** Per-person price in the owner's words, e.g. "$65 per person". */
  pricePerPerson?: string;
  /** Host perk in the owner's words, e.g. "refreshments on us for the group". */
  hostPerk?: string;
  /** Openings in the owner's words, e.g. "Saturday mornings this spring". */
  openings?: string;
  /** How to book, e.g. a booking link or phone number. */
  contact?: string;
  moment: BridalPartyMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the moment. */
export function buildBridalPartyTexts(input: BridalPartyInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const occasion = clean(input.occasion ?? "", 40) || "bridal party";
  const capacity = clean(input.capacity ?? "", 80);
  const services = clean(input.services ?? "", 100);
  const price = clean(input.pricePerPerson ?? "", 60);
  const perk = clean(input.hostPerk ?? "", 100);
  const openings = clean(input.openings ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const capacityLine = capacity
    ? `We can seat ${capacity}, so everyone is together for the whole visit. `
    : "We seat your group side by side, so everyone is together for the whole visit. ";
  const servicesLine = services ? `Most groups choose ${services}. ` : "";
  const priceLine = price
    ? `It is ${price}, and everyone simply pays at the salon on the day. `
    : "Send us the services each guest wants and we will confirm the per-person price in our reply — everyone simply pays at the salon on the day. ";
  const perkLine = perk ? `For the group, ${perk}. ` : "";
  const openingsLine = openings ? `We currently have ${openings} open for groups. ` : "";
  const nextStep = contact
    ? `Tell us your date, group size and services here: ${contact} — and we will hold the chairs together.`
    : "Reply with your date, group size and the services you have in mind, and we will hold the chairs together.";

  const banks: Record<BridalPartyMoment, string[]> = {
    "reply-inquiry": [
      `Hi, this is ${salon} — thank you for thinking of us for your ${occasion}! Yes, we would love to host you. ${capacityLine}${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
      `Hello from ${salon}, and congratulations! A ${occasion} morning with us is easy: ${capacityLine}${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
      `Hi, ${salon} here — we host ${occasion} groups and we would be glad to have yours. ${capacityLine}${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
    ],
    "invite-post": [
      `Planning a ${occasion}? Bring your favorite people to ${salon}. ${capacityLine}${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
      `Some nail days are better together. ${salon} now hosts ${occasion} groups — ${capacity ? `we seat ${capacity}` : "chairs side by side"}, good company, beautiful sets. ${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
      `Tag the friend who is organizing the ${occasion}: ${salon} would love to host your group. ${capacityLine}${servicesLine}${priceLine}${perkLine}${openingsLine}${nextStep}`,
    ],
    "confirm-week": [
      `Hi, this is ${salon} — we are looking forward to your ${occasion} with us! ${capacityLine}Could you reply with the final group size and each guest's service, so we line up the right chairs and techs? ${priceLine}${perkLine}If plans change for anyone, just tell us here — no stress at all.`,
      `Hello from ${salon}, your ${occasion} is almost here. ${capacityLine}Please confirm the final headcount and services in one reply, and arrive together if you can so the group starts at the same time. ${priceLine}${perkLine}We cannot wait to celebrate with you.`,
      `Hi, ${salon} here — checking in before your ${occasion}. ${capacityLine}A quick reply with the final group size and services helps us have everything ready when you walk in. ${priceLine}${perkLine}See you soon!`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
