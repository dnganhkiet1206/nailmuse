/**
 * Free "men's manicure / men's grooming" text generator (public funnel).
 * Research 30/12/2026: web and social both show men's nail care as
 * the fastest-growing salon segment — recent industry write-ups put
 * male bookings up sharply year over year with men 25-40 the biggest
 * new group, and this week's social is full of men's manicure and
 * pedicure reels from ordinary salons, not just men's-only concepts.
 * Most first visits are maintenance, not color: clean shape, cuticle
 * care, callus-softening pedicure, matte or no finish. The barrier is
 * not price, it is not knowing what to ask for — so the winning text
 * names the service plainly, says no polish is needed, and gives a
 * weekday chair that fits lunch or after work. The money is the
 * rhythm: a first visit that feels easy becomes a standing
 * maintenance chair every few weeks at full price, and a partner or
 * friend who brought him in is the cheapest referral there is.
 * Distinct from fathers_day (a gift for dad, once a year) and
 * healthcare_nails (a workplace rule): here the trigger is an
 * untapped year-round segment. Welcome by construction: never mock,
 * never "real men" talk, never assume color is unwanted or wanted —
 * clean and natural is a real option, clear/matte finish too. No
 * medical claims: never promise to treat ingrown nails, fungus,
 * pain or any condition, and never diagnose — comfort and grooming
 * only. Consent first: only message a client who asked to hear from
 * the salon, or invite through a regular who asked to bring him —
 * never scrape or buy contact lists. Honest by construction:
 * occasion, look, service, perk and times are only the owner's own
 * choices — blanks stay neutral, templates never invent a date,
 * price, slot or scarcity, never offer a blanket or % discount
 * (every discount dollar comes out of the owner share while techs
 * are paid on the original service total), and never suggest a
 * deposit, prepaid plan, membership or gift card; he pays at the
 * salon on the day. Pure templates: no AI cost, no signup.
 */

export const MENS_GROOMING_MOMENTS = [
  { value: "first-visit", label: "First visit — clean, simple, no polish needed" },
  { value: "weekday-rhythm", label: "Weekday rhythm — lunch or after-work maintenance" },
  { value: "event-ready", label: "Event-ready — wedding, photos, big week" },
] as const;

export type MensGroomingMoment =
  (typeof MENS_GROOMING_MOMENTS)[number]["value"];

export function isMensGroomingMoment(
  value: string,
): value is MensGroomingMoment {
  return MENS_GROOMING_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface MensGroomingInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "the wedding next month". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "clean and natural, no shine". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: MensGroomingMoment;
  seed?: number;
}

/** Three copy-ready men's grooming texts matched to the moment. */
export function buildMensGroomingTexts(
  input: MensGroomingInput,
): string[] {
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
  const occasion = occasionPlan || "your next big week";
  const look = lookPlan || "clean, short and natural";
  const service = servicePlan || "a men's manicure";
  const perkLine = perkPlan ? ` A little thank-you from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<MensGroomingMoment, string[]> = {
    "first-visit": [
      `${hi}first time thinking about it? ${salon} keeps it simple: ${service} — shape, cuticle care, ${look} finish, no polish needed unless you want it. In, tidy, out, no fuss and no guesswork about what to ask for.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}hands take a beating at work and the gym. ${salon} does ${service} made for maintenance: hangnails tidied, edges smooth, ${look}. Come as you are — we will walk you through it in one visit.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `New to the salon chair? ${salon} welcomes first-timers with ${service}: clean shape, healthy-looking cuticles, ${look}, and a finish that is yours to pick — bare, matte or clear. Straightforward from start to finish.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "weekday-rhythm": [
      `${hi}keep it on a rhythm and it stays easy: ${service} at ${salon} on a quiet weekday chair — lunch break or after work, ${look}, then the same slot every few weeks so it is one less thing to plan.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}after ${occasion}, reset with ${service} at ${salon}. Weekday chairs are calm and quick to book, and a standing maintenance rhythm keeps hands and feet comfortable year-round — move or skip by reply, no pressure.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Maintenance beats rescue: ${salon} can keep your set ${look} on a weekday rhythm that fits your schedule. Short, clean, consistent — book the next chair before you leave and forget about it until then.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "event-ready": [
      `${hi}getting ready for ${occasion}? Book ${service} at ${salon} a day or two before: ${look}, clean edges that look sharp in photos and close-ups, no shine unless you ask. Then lock the next chair so the rhythm sticks after the event.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}big week coming up — ${occasion} is exactly when tidy hands matter. ${salon} does ${service}, ${look} and photo-ready, timed so you walk in fresh. Bring a friend or the whole crew and sit side by side.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `For ${occasion}, details show. ${salon} offers ${service} for the groom, the crew or anyone on camera: ${look}, smooth cuticles, comfortable feet for a long day. Book the chair, then rebook the rhythm.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
