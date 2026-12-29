/**
 * Free "new neighbor welcome" text generator (public funnel).
 * Research 29/12/2026: a person who just moved chooses her new
 * places in the first two to eight weeks, and a nail salon is a
 * choose-once-then-stick business — win the first visit and she
 * rebooks every two to three weeks for years. The cheapest door
 * in is not ads: it is the people who meet her first — apartment
 * leasing offices, realtors handing over keys, the hair salon,
 * gym and coffee shop nearby — with a small welcome card they can
 * hand over in one sentence. Social is full of "new client
 * welcome offer" and first-appointment guide posts for the same
 * reason. Distinct from grand opening (the salon is new),
 * first-visit follow-up (after she already came) and referral
 * (a client sends a friend): here the client is new to the area
 * and has no salon home yet. Honest by construction: partner,
 * service, perk, directions and times are only the owner's own
 * choices — blanks stay neutral, templates never invent a price,
 * distance, parking claim or slot, never offer a blanket or %
 * discount (every discount dollar comes out of the owner share
 * while techs are paid on the original service total), and never
 * suggest a deposit, prepaid plan, membership or gift card; she
 * pays at the salon on the day. Consent by construction: the
 * partner hands the card over — the salon never asks for or buys
 * anyone's contact details, and the follow-up only goes to
 * neighbors who asked to hear from the salon. Pure templates:
 * no AI cost, no signup.
 */

export const NEW_NEIGHBOR_MOMENTS = [
  { value: "partner-pitch", label: "Ask a local partner to hand out welcome cards" },
  { value: "welcome-card", label: "Welcome card / post for new neighbors" },
  { value: "settling-in", label: "Gentle follow-up — only if she asked to hear from you" },
] as const;

export type NewNeighborMoment = (typeof NEW_NEIGHBOR_MOMENTS)[number]["value"];

export function isNewNeighborMoment(value: string): value is NewNeighborMoment {
  return NEW_NEIGHBOR_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NewNeighborInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen partner, e.g. "your leasing office". Blank = neutral. */
  partnerPlan?: string;
  /** Owner-chosen first service. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost welcome perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen directions, e.g. "easy parking right out front". */
  findUsPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: NewNeighborMoment;
  seed?: number;
}

/** Three copy-ready new-neighbor welcome texts matched to the moment. */
export function buildNewNeighborTexts(input: NewNeighborInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const partnerPlan = clean(input.partnerPlan ?? "", 80);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const findUsPlan = clean(input.findUsPlan ?? "", 90);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const partner = partnerPlan || "your front desk";
  const service = servicePlan || "a fresh set";
  const perkLine = perkPlan ? ` Your first visit comes with ${perkPlan}.` : "";
  const findUsLine = findUsPlan ? ` Find us easily: ${findUsPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that suits you and we will hold a chair.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<NewNeighborMoment, string[]> = {
    "partner-pitch": [
      `Hi, I am with ${salon}, your neighbor nearby. New residents often ask where to get their nails done while they are still unpacking — may we leave a small stack of welcome cards with ${partner} for anyone who asks?${perkLine} No work for your team, and we will happily keep your cards at our desk in return. — ${salon}${reachLine}`,
      `Hello from ${salon}! We would love to welcome your new neighbors properly: a simple welcome card for ${partner} that says where we are and what a first visit looks like.${perkLine} One sentence is all it takes to hand over, and we will return the favor for your business. — ${salon}${reachLine}`,
      `Hi there, ${salon} here — we look after a lot of your neighbors already. When someone new asks for a nail recommendation, a welcome card from ${partner} helps her find her salon home in week one instead of month three.${perkLine} May we drop off a small stack this week? — ${salon}${reachLine}`,
    ],
    "welcome-card": [
      `New to the neighborhood? Welcome — ${salon} would love to be your nail home. Start with ${service}, meet the team, and see why neighbors keep coming back.${perkLine}${findUsLine}${timesLine} — ${salon}${reachLine}`,
      `Just moved in? Unpacking can wait an hour. ${salon} is nearby and ready when you are: ${service}, a warm welcome, and a chair with your name on it.${perkLine}${findUsLine}${timesLine} — ${salon}${reachLine}`,
      `Hello, new neighbor — finding your places takes a few weeks, so here is one sorted: ${salon} for ${service} and the little reset every new home needs.${perkLine}${findUsLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "settling-in": [
      `${hi}settling in yet? No rush at all — when the boxes are done, ${salon} is nearby for ${service} and a proper first welcome.${perkLine}${findUsLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}you asked us to check in, so here is your gentle nudge from ${salon}: your first visit is still waiting whenever the new routine allows.${perkLine}${findUsLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}new home, new routine — most of our regulars started exactly where you are. Come meet us at ${salon} for ${service}, and we will book your next visit before you leave so the rhythm sticks.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
