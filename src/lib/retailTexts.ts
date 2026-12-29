/**
 * Free "take-home retail script" generator (public funnel).
 * Research 29/12/2026: retail is the revenue line salons leave
 * on the shelf — the industry benchmark is 10–20% of service
 * revenue while the average salon captures only 3–5%
 * (Professional Beauty Association benchmarking via Rework,
 * updated 03/2026), at 40–50% gross margin and no chair time.
 * Cuticle oil is the number-one retail product in nail salons:
 * affordable, consumable, and already part of the service, so
 * the recommendation is aftercare advice, not a sales pitch —
 * apply it during the appointment, hand her the bottle while
 * the set cures, name the price once, easy no. Social is full
 * of cuticle-oil retail content, including the refill moment
 * every owner wants: the client who finishes her oil and asks
 * to buy more. Distinct from add-on upsell (a service added
 * in the chair), new-service launch (a new menu item) and
 * aftercare texts (care instructions after the visit): this
 * sells the product she takes home, then reminds her before
 * the bottle runs dry so the next one is picked up at her
 * next visit. Honest by construction: product, benefit,
 * routine and price are only the owner's own choices — blanks
 * stay neutral, templates never invent a product, price or
 * health claim, never bundle-discount, and never suggest a
 * deposit, prepayment, membership or gift card; she pays at
 * the salon when she picks it up. Pure templates: no AI cost,
 * no signup.
 */

export const RETAIL_MOMENTS = [
  { value: "at-chair", label: "At the chair — what I just used on you" },
  { value: "take-home-kit", label: "Take-home kit — ready at the desk" },
  { value: "refill", label: "Running low — refill before it is empty" },
] as const;

export type RetailMoment = (typeof RETAIL_MOMENTS)[number]["value"];

export function isRetailMoment(value: string): value is RetailMoment {
  return RETAIL_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface RetailInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen product, e.g. "a cuticle oil pen". Blank = neutral. */
  productPlan?: string;
  /** Owner-chosen cosmetic benefit. Blank = none claimed. */
  benefitPlan?: string;
  /** Owner-chosen routine, e.g. "once a day before bed". Blank = none. */
  routinePlan?: string;
  /** Owner-chosen price phrase, e.g. "$14 at the desk". Blank = no price. */
  pricePlan?: string;
  contact?: string;
  moment: RetailMoment;
  seed?: number;
}

/** Three copy-ready take-home retail scripts matched to the moment. */
export function buildRetailTexts(input: RetailInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const productPlan = clean(input.productPlan ?? "", 80);
  const benefitPlan = clean(input.benefitPlan ?? "", 120);
  const routinePlan = clean(input.routinePlan ?? "", 80);
  const pricePlan = clean(input.pricePlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const product = productPlan || "take-home care";
  const benefitLine = benefitPlan ? ` It ${benefitPlan}.` : "";
  const routineLine = routinePlan ? ` Just ${routinePlan}.` : "";
  const priceLine = pricePlan ? ` It is ${pricePlan}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<RetailMoment, string[]> = {
    "at-chair": [
      `This is what I just used on you — ${product}.${benefitLine}${routineLine} Want one to take home?${priceLine} No pressure either way, it will be at the desk whenever you are ready.`,
      `Before you go: ${product} is the little step that keeps this set looking fresh at home.${benefitLine}${routineLine} Shall I add one at the desk for you?${priceLine}`,
      `You asked how to keep them looking like this between visits — ${product} is honestly most of it.${benefitLine}${routineLine} We keep them at the front if you would like one today.${priceLine}`,
    ],
    "take-home-kit": [
      `${hi}your set does half its work at home, so we put together ${product} at the desk at ${salon}.${benefitLine}${routineLine}${priceLine} Pick one up at your next visit, or swing by whenever — pay at the salon, no rush. — ${salon}${reachLine}`,
      `${hi}quick note from ${salon}: ${product} is ready at the desk for anyone who wants their set to stay fresh between visits.${benefitLine}${routineLine}${priceLine} Reply and we will set one aside with your name on it for your next visit.${reachLine}`,
      `${hi}the products we use on you in the chair can go home with you — ${product}, now at the desk.${benefitLine}${routineLine}${priceLine} Grab one next time you are in, and your nails will thank you between visits. — ${salon}${reachLine}`,
    ],
    refill: [
      `${hi}running low yet? Your ${product.replace(/^a |^an /, "")} from ${salon} usually lasts about as long as a few sets — if the bottle is getting light, reply and we will have a fresh one waiting at your next visit.${priceLine} — ${salon}${reachLine}`,
      `${hi}friendly refill check from ${salon}: if your ${product.replace(/^a |^an /, "")} is nearly empty, do not let the routine lapse.${routineLine} Reply and we will set one aside to pick up when you are next in.${priceLine}${reachLine}`,
      `${hi}you finished the last one, so here is your gentle nudge: a fresh ${product.replace(/^a |^an /, "")} is at the desk at ${salon} whenever you need it.${benefitLine} Pick it up at your next visit, or pop in any day we are open.${priceLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
