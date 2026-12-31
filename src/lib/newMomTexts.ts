/**
 * Free "new mom reset" text generator (public funnel).
 * Research 31/12/2026: social this month is full of "first set
 * postpartum" and "New Mommy Reset" content — a regular who
 * disappeared during pregnancy and the newborn weeks comes back
 * for one quiet hour, and that first chair decides whether she
 * becomes a rhythm regular again or drifts to whoever is closest.
 * Nail-care guidance for new moms converges on short, smooth,
 * low-maintenance nails that survive constant handwashing, with
 * polish optional until she has real dry time. Money: she is a
 * known regular returning at full price, a calm weekday chair
 * suits her schedule, her partner, friend or mom beside her turns
 * one chair into two, and a back-to-work rhythm keeps her for
 * years. Distinct from baby_shower (the party before the baby)
 * and mothers_day (one gift day a year): here the trigger is her
 * own return. Honest by construction: occasion, look, service,
 * perk and times are only the owner's own choices — blanks stay
 * neutral, templates never invent a date, price, slot or scarcity,
 * never offer a blanket or % discount (every discount dollar
 * comes out of the owner share while techs are paid on the
 * original service total), and never suggest a deposit, prepaid
 * plan, membership or gift card; she pays at the salon on the
 * day. Care first: no guilt about time away, no comments on her
 * body or appearance, no assumptions about feeding, sleep,
 * childcare or how she feels, never promise to treat a nail or
 * skin condition, and any detail about a quiet room or bringing
 * the baby is only stated if the owner chose it and it is true.
 * Consent first: only message a client who shared her news or
 * asked to hear from the salon, or invite through a regular who
 * asked to bring her — never scrape mom groups, registries or
 * hospital lists. Pure templates: no AI cost, no signup.
 */

export const NEW_MOM_MOMENTS = [
  { value: "first-reset", label: "First reset — one quiet hour, short & easy" },
  { value: "bring-your-person", label: "Bring your person — two chairs side by side" },
  { value: "back-to-rhythm", label: "Back to rhythm — a regular chair that fits" },
] as const;

export type NewMomMoment = (typeof NEW_MOM_MOMENTS)[number]["value"];

export function isNewMomMoment(value: string): value is NewMomMoment {
  return NEW_MOM_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NewMomInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your first week back at work". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "short and smooth, soft pink". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: NewMomMoment;
  seed?: number;
}

/** Three copy-ready new-mom reset texts matched to the moment. */
export function buildNewMomTexts(input: NewMomInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const occasionPlan = clean(input.occasionPlan ?? "", 70);
  const lookPlan = clean(input.lookPlan ?? "", 60);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const occasion = occasionPlan || "whenever you are ready";
  const look = lookPlan || "short, smooth and easy to keep";
  const service = servicePlan || "a gentle manicure";
  const perkLine = perkPlan ? ` A little welcome-back from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<NewMomMoment, string[]> = {
    "first-reset": [
      `${hi}we have missed you at ${salon}. Whenever you are ready for one quiet hour, ${service} — ${look} — is waiting, no rush and no pressure.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}thinking of you. ${occasion === "whenever you are ready" ? "When the time feels right" : `For ${occasion}`}, come sit with us at ${salon} for ${service}, ${look}. One calm hour, just for you.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Your chair is still here at ${salon}: ${service}, ${look}, at a pace that suits you. Come as you are — we will take care of the rest.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "bring-your-person": [
      `${hi}ready for a little reset? Bring your favorite person and sit side by side at ${salon} for ${service}, ${look} — two chairs, one quiet hour together.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}${occasion === "whenever you are ready" ? "when you are ready" : `for ${occasion}`}, ${salon} can seat you and your person side by side for ${service}, ${look}. Pick a day together and we will hold the chairs.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Two chairs, no fuss: you and your person at ${salon} for ${service}, ${look}. A small outing that feels like a deep breath.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "back-to-rhythm": [
      `${hi}welcome back to your rhythm. Book ${service} at ${salon}, ${look}, and we will set the next chair before you leave so it is one less thing to think about.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}${occasion === "whenever you are ready" ? "as life finds its rhythm" : `for ${occasion}`}, let ${salon} keep your nails simple: ${service}, ${look}, every few weeks at a time that fits your week.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Same chair, easy rhythm: ${service} at ${salon}, ${look}. Tell us what your weeks look like now and we will find a regular time that works.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
