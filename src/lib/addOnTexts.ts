/**
 * Free "add-on script" generator (public funnel).
 * Research 27/12/2026: average ticket is the fastest revenue lever
 * that needs no new client — one priced add-on question asked
 * mid-service (never at the register), two options so she chooses
 * WHICH, price and minutes said out loud in the same sentence
 * (Gratsio average-ticket scripts; Zenoti reports ~$872/month per
 * location from online add-ons alone; a $10 add-on accepted by 1
 * in 3 clients is ~+$200/month at 60 appointments). Social is full
 * of add-on price-list graphics and chrome/cat-eye specials, but
 * nobody hands the tech the sentence to say at the chair — and for
 * Vietnamese-owned salons that English sentence is the barrier:
 * techs stay silent rather than risk sounding pushy. Polisha
 * already has the in-app add_on_upsell campaign; this is its
 * missing front door. Winning move: one calm question, mid-service,
 * two owner-priced options with honest minutes, an easy no, asked
 * once — plus the same offer as a pre-visit text and a menu post
 * so the extra minutes are booked, not squeezed. Skip the blanket
 * discount: a % cut comes straight out of the owner's share when
 * techs are paid on the original ticket; the add-on raises the
 * ticket instead. Honest by construction: add-ons, prices, minutes,
 * service and contact are only ever the owner's own choices —
 * blank fields fall back to neutral wording, templates never
 * invent a price, minutes or scarcity, make no medical claims,
 * and never suggest a deposit, prepayment, membership or gift
 * card (paid at the salon on the day).
 * Pure templates: no AI cost, no signup.
 */

export const ADD_ON_MOMENTS = [
  { value: "chairside", label: "At the chair — what the tech says" },
  { value: "pre-visit", label: "Text before her visit" },
  { value: "menu-post", label: "Social post — add-on menu" },
] as const;

export type AddOnMoment = (typeof ADD_ON_MOMENTS)[number]["value"];

export function isAddOnMoment(value: string): value is AddOnMoment {
  return ADD_ON_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface AddOnInput {
  salon: string;
  /** Client's first name, only for the pre-visit text. */
  clientName?: string;
  /** Base service in the owner's words, e.g. "gel fill". */
  service?: string;
  /** First add-on, e.g. "chrome finish". */
  addOnA?: string;
  /** Its price in the owner's words, e.g. "$10". */
  priceA?: string;
  /** Its honest extra time, e.g. "about 5 extra minutes". */
  minutesA?: string;
  /** Second add-on — two options turn "whether" into "which". */
  addOnB?: string;
  priceB?: string;
  minutesB?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: AddOnMoment;
  seed?: number;
}

const NO_ARTICLE = new Set(["french tips", "callus care", "cat-eye gel"]);

function withArticle(addOn: string): string {
  if (NO_ARTICLE.has(addOn.toLowerCase())) return addOn;
  return /^[aeiou]/i.test(addOn) ? `an ${addOn}` : `a ${addOn}`;
}

/** "a chrome finish for $10, about 5 extra minutes" — owner facts only. */
function optionPhrase(addOn: string, price: string, minutes: string, fallback: string): string {
  const name = addOn ? withArticle(addOn) : fallback;
  const priceLine = price ? ` for ${price}` : "";
  const minutesLine = minutes ? `, ${minutes}` : "";
  return `${name}${priceLine}${minutesLine}`;
}

/** Three copy-ready scripts matched to the add-on moment. */
export function buildAddOnTexts(input: AddOnInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const optionA = optionPhrase(
    clean(input.addOnA ?? "", 80),
    clean(input.priceA ?? "", 40),
    clean(input.minutesA ?? "", 60),
    "one small upgrade",
  );
  const optionB = optionPhrase(
    clean(input.addOnB ?? "", 80),
    clean(input.priceB ?? "", 40),
    clean(input.minutesB ?? "", 60),
    "another small upgrade",
  );
  const serviceLine = service || "your usual set";
  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const easyNo = "Totally fine either way — your usual set is perfect as is.";
  const bookStep = contact
    ? `Mention it when you book so we save the extra minutes: ${contact}.`
    : "Mention it when you book so we save the extra minutes.";

  const banks: Record<AddOnMoment, string[]> = {
    chairside: [
      `[Mid-service, ask once] "While you are already here, I can add ${optionA}, or ${optionB}. Which sounds better today?" [If she says no] "${easyNo}"`,
      `[While her hands soak] "Quick idea for your ${serviceLine}: ${optionA}, or ${optionB} — I will add it to today's ticket, no surprise at checkout. Want one of them?" [If she says no] "${easyNo}"`,
      `[Before the top coat] "Two little upgrades go well with your ${serviceLine}: ${optionA}, or ${optionB}. Which one shall I do?" [If she says no] "${easyNo}"`,
    ],
    "pre-visit": [
      `${hi}see you soon at ${salon} for your ${serviceLine}. Want a little extra this time? Reply 1 for ${optionA}, or 2 for ${optionB} — added during your normal appointment, paid at the salon as usual. No reply means your usual set, no pressure. — ${salon}`,
      `${hi}your ${serviceLine} at ${salon} is coming up. Two small upgrades if you feel like it: 1) ${optionA}, or 2) ${optionB}. Reply 1 or 2 and we will save the minutes, paid at the salon as usual; ignore this and nothing changes. — ${salon}`,
      `${hi}quick add-on menu from ${salon} before your ${serviceLine}: ${optionA}, or ${optionB}. Reply with your pick and we will note it on your appointment — paid at the salon on the day. ${easyNo} — ${salon}`,
    ],
    "menu-post": [
      `Make your ${serviceLine} yours at ${salon}: add ${optionA}, or ${optionB}. No extra trip — it happens during your normal appointment, price and minutes up front, paid at the salon as usual — your call, no pressure. ${bookStep} — ${salon}`,
      `Small upgrades, honest prices at ${salon}: ${optionA}; ${optionB}. Attach one to your ${serviceLine} and leave with the version you actually wanted — totally fine to skip, too. ${bookStep} — ${salon}`,
      `Your chair, your call at ${salon}: ${optionA}, or ${optionB}, added to your ${serviceLine} while you are already here. ${easyNo} ${bookStep} — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
