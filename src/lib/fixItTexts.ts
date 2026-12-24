/**
 * Free "nail fix-it / service recovery" text generator (public funnel).
 * Research 24/12/2026: the message every nail salon eventually gets is a
 * photo of a lifted or chipped nail, or a client who does not like the
 * shape. How the owner answers decides whether she comes back — and
 * whether the complaint becomes a public one-star review. The playbook
 * that repeats across salon policy pages and industry guidance: reply
 * fast, listen first, ask for a photo before deciding, offer a fix
 * before a refund, and publish a written fix window (salons commonly
 * post 3 days for regular polish, 5–7 days for gel/dip/enhancements)
 * so early lifting — usually an application fault — is fixed free in
 * the original color, while breakage weeks later is priced kindly and
 * clearly per nail instead of argued about. A fix keeps the client and
 * costs one chair slot; silence loses her and invites the review.
 * Honest by construction: the fix window, repair price, service and
 * open times are only ever the owner's own words — blank fields fall
 * back to neutral wording ("message us as soon as you notice",
 * "we will confirm the repair price before we start"), templates
 * never invent a window, a price or a time, never blame the client,
 * never condition a fix on changing or removing a review, and never
 * suggest a deposit, a prepaid plan or a gift card (Polisha never
 * takes salon-client money up front). Pain, redness or swelling is
 * not a marketing moment: the page copy tells owners to remove the
 * product and send the client to a doctor.
 * Pure templates: no AI cost, no signup.
 */

export const FIX_IT_MOMENTS = [
  { value: "just-told-us", label: "She just told us — fix it free" },
  { value: "outside-window", label: "Breakage later — kind repair price" },
  { value: "policy-post", label: "Post our fix-it guarantee" },
] as const;

export type FixItMoment = (typeof FIX_IT_MOMENTS)[number]["value"];

export function isFixItMoment(value: string): value is FixItMoment {
  return FIX_IT_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface FixItInput {
  salon: string;
  /** Client first name, only for the two personal texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "gel manicure". */
  service?: string;
  /** Fix window in the owner's words, e.g. "7 days". */
  fixWindow?: string;
  /** Repair price after the window, e.g. "$10 per nail". */
  repairPrice?: string;
  /** Two real open times, e.g. "tomorrow 10am or Thu 2pm". */
  openTimes?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: FixItMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the recovery moment. */
export function buildFixItTexts(input: FixItInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 80);
  const fixWindow = clean(input.fixWindow ?? "", 60);
  const repairPrice = clean(input.repairPrice ?? "", 80);
  const openTimes = clean(input.openTimes ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service ? `your ${service}` : "your nails";
  const windowLine = fixWindow
    ? `within ${fixWindow} of your appointment`
    : "as soon as you notice it";
  const timesStep = openTimes
    ? `I can fix it ${openTimes} — which works for you?`
    : contact
      ? `Message us here or at ${contact} and we will find you the soonest chair.`
      : "Reply here and we will find you the soonest chair.";
  const priceLine = repairPrice
    ? `A repair is ${repairPrice}, confirmed before we start — no surprises. `
    : "We will confirm the exact repair price before we start — no surprises. ";
  const reachStep = contact
    ? `Just message us here or at ${contact}.`
    : "Just message us here.";

  const banks: Record<FixItMoment, string[]> = {
    "just-told-us": [
      `${hi}thank you for telling us — and I'm sorry ${serviceLine} didn't hold the way it should. Please send me a quick photo so I can see exactly what happened, and we will fix it free in your original color. ${timesStep} — ${salon}`,
      `${hi}I'm so glad you messaged instead of just living with it. A chip or lift this soon is on us, not you: send a photo and we will make it right free, same color, same shape. ${timesStep} — ${salon}`,
      `${hi}sorry about that — that's not the set we wanted you to leave with. Come back in and we will repair it free in your original color; a photo first helps us have everything ready. ${timesStep} — ${salon}`,
    ],
    "outside-window": [
      `${hi}thanks for letting us know — let's get that nail looking right again. ${priceLine}${timesStep} And if your fill is coming due, we can do both in one visit. — ${salon}`,
      `${hi}oh no, sorry about the break — it happens to the best sets. ${priceLine}${timesStep} We will match your color and shape so it blends right in. — ${salon}`,
      `${hi}we can absolutely fix that for you. ${priceLine}${timesStep} A little cuticle oil each night helps the rest of the set last, too. — ${salon}`,
    ],
    "policy-post": [
      `Our promise at ${salon}: if ${serviceLine === "your nails" ? "your gel, dip or enhancement" : `your ${service}`} chips or lifts ${windowLine}, message us with a photo and we fix it free in your original color. Life happens after that too — ${priceLine.charAt(0).toLowerCase()}${priceLine.slice(1)}${reachStep}`,
      `Nails should last, and when they don't, we want to hear it from you first. At ${salon}, early chips and lifts reported ${windowLine} are repaired free, same color and shape. Later breakage? ${priceLine}${reachStep}`,
      `The ${salon} fix-it guarantee: tell us ${windowLine} about any chip or lift and the repair is on us — just send a photo so we can see it. After that, repairs stay simple and honest: ${priceLine.charAt(0).toLowerCase()}${priceLine.slice(1)}${reachStep}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
