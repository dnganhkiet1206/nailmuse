/**
 * Free "tax-refund season upgrade" text generator (public funnel).
 * Research 24/12/2026: late February into March is the money moment
 * after Valentine's — tax refunds land (the IRS issues most e-file
 * refunds within 21 days; EITC/ACTC refunds are held by law until
 * mid-February, with most arriving by early March), so clients have
 * cash and choose the upgrade they skipped all winter: a full set
 * instead of a fill, a deluxe pedicure, nail-art add-ons, or two
 * chairs with a friend. That bridges the Valentine-to-spring/prom
 * gap and raises the ticket instead of discounting — a % discount
 * comes straight out of the owner's share when techs are paid on the
 * full service total, so the framing is upgrade + small perk.
 * Honest by construction: upgrade, price difference, times, perk and
 * contact are only ever the owner's own words — blank fields fall
 * back to neutral wording, templates never invent a price, discount,
 * date or scarcity, and never suggest a deposit, a prepaid plan or a
 * gift card (Polisha never takes salon-client money up front; the
 * upgrade is paid at the salon on the day). Client-facing copy stays
 * tasteful: "treat-yourself season", never pressure, never tax
 * advice, and never a promise about refund timing or amounts.
 * Pure templates: no AI cost, no signup.
 */

export const TAX_REFUND_MOMENTS = [
  { value: "treat-yourself-post", label: "Social post — treat-yourself season" },
  { value: "regular-upgrade", label: "Text a regular — offer the upgrade" },
  { value: "bring-a-friend", label: "Bring a friend — two chairs" },
] as const;

export type TaxRefundMoment = (typeof TAX_REFUND_MOMENTS)[number]["value"];

export function isTaxRefundMoment(value: string): value is TaxRefundMoment {
  return TAX_REFUND_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TaxRefundInput {
  salon: string;
  /** Client first name, only for the personal texts. */
  clientName?: string;
  /** Upgrade in the owner's words, e.g. "a full set instead of a fill". */
  upgrade?: string;
  /** Price difference in the owner's words, e.g. "$15 more than a fill". */
  priceDifference?: string;
  /** Two real open times, e.g. "Thu 2pm or Sat 11am". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free nail-art accent". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: TaxRefundMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the treat-yourself moment. */
export function buildTaxRefundTexts(input: TaxRefundInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const upgrade = clean(input.upgrade ?? "", 100);
  const priceDifference = clean(input.priceDifference ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const upgradeLine = upgrade || "the upgrade you have been eyeing";
  const priceLine = priceDifference ? ` (${priceDifference})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const bookStep = times
    ? `I can hold ${times} for you — which works?`
    : contact
      ? `Message us here or at ${contact} and we will find your chair.`
      : "Reply here and we will find your chair.";
  const postStep = contact
    ? `Book at ${contact} — pay at the salon on the day.`
    : "Message us to book — pay at the salon on the day.";

  const banks: Record<TaxRefundMoment, string[]> = {
    "treat-yourself-post": [
      `It's treat-yourself season at ${salon}. You did the sensible version all winter — this visit, go for ${upgradeLine}${priceLine}.${perkLine} ${postStep} — ${salon}`,
      `Tax-refund season is treat-yourself season at ${salon}: ${upgradeLine}${priceLine}, done properly, no rushing.${perkLine} ${postStep} — ${salon}`,
      `A little upgrade goes a long way. This season at ${salon}, treat yourself to ${upgradeLine}${priceLine} — the version you actually want.${perkLine} ${postStep} — ${salon}`,
    ],
    "regular-upgrade": [
      `${hi}it's treat-yourself season, so I wanted our regulars to hear it first: at ${salon} you can upgrade this visit to ${upgradeLine}${priceLine}.${perkLine} ${bookStep} Pay at the salon on the day, as always. — ${salon}`,
      `${hi}you have been doing the sensible version all winter. This time at ${salon}, how about ${upgradeLine}${priceLine}?${perkLine} ${bookStep} — ${salon}`,
      `${hi}a small treat, just because: ${upgradeLine}${priceLine} at ${salon} this visit, instead of the usual.${perkLine} ${bookStep} No pressure either way — your usual chair is yours. — ${salon}`,
    ],
    "bring-a-friend": [
      `${hi}treat-yourself season is better with company: bring a friend to ${salon} and take two chairs side by side — ${upgradeLine}${priceLine} for you, her pick for her.${perkLine} ${bookStep} You each pay at the salon on the day. — ${salon}`,
      `${hi}grab your favorite person: two chairs, side by side at ${salon}. Upgrade yours to ${upgradeLine}${priceLine} and let her choose hers.${perkLine} ${bookStep} — ${salon}`,
      `${hi}make it a date, not an errand. Bring a friend to ${salon} this season, sit side by side, and go for ${upgradeLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
