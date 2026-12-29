/**
 * Free "just engaged" text generator (public funnel).
 * Research 29/12/2026: about 40% of proposals land between
 * Thanksgiving and Valentine's Day, December is the top month,
 * and nearly 60% of couples start planning within a month
 * (The Knot 2026 Real Weddings Study, via Dec 2026 coverage);
 * salon press the same week names the post-Christmas chair
 * drop and says to reach the bride before she finds someone
 * else. Her first nail need is immediate — ring close-up
 * photos everyone will zoom into — then engagement photos and
 * the party, then a year-plus of planning visits before the
 * bridal party chairs. Distinct from bridal party (wedding
 * week group) and Valentine (a date-night set): this captures
 * the bride in the week she gets the ring, while January
 * chairs sit quiet. Honest by construction: look, photo
 * moment, service, perk and times are only the owner's own
 * choices — blanks stay neutral, templates never invent a
 * wedding date, price, slot or scarcity, never offer a
 * blanket or % discount (every discount dollar comes out of
 * the owner share while techs are paid on the original
 * service total), and never suggest a deposit, prepaid plan,
 * membership or gift card; she pays at the salon on the day.
 * Consent by construction: the congrats text goes to a client
 * who shared her news with the salon or asked to hear from
 * it — never scrape or buy engagement announcements. Pure
 * templates: no AI cost, no signup.
 */

export const JUST_ENGAGED_MOMENTS = [
  { value: "ring-photo", label: "She just got the ring — congrats + ring-photo set" },
  { value: "photos-party", label: "Engagement photos / party coming up" },
  { value: "planning-rhythm", label: "Keep her through planning, toward the big day" },
] as const;

export type JustEngagedMoment = (typeof JUST_ENGAGED_MOMENTS)[number]["value"];

export function isJustEngagedMoment(value: string): value is JustEngagedMoment {
  return JUST_ENGAGED_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface JustEngagedInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen bridal look, e.g. "soft French". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen photo moment, e.g. "before your engagement photos". */
  photoPlan?: string;
  /** Owner-chosen service. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost congrats perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: JustEngagedMoment;
  seed?: number;
}

/** Three copy-ready just-engaged texts matched to the moment. */
export function buildJustEngagedTexts(input: JustEngagedInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const lookPlan = clean(input.lookPlan ?? "", 60);
  const photoPlan = clean(input.photoPlan ?? "", 70);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const look = lookPlan || "a clean, photo-ready set";
  const photoMoment = photoPlan || "before the photos";
  const service = servicePlan || "a fresh set";
  const perkLine = perkPlan ? ` A little congrats from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that suits you and we will hold a chair.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<JustEngagedMoment, string[]> = {
    "ring-photo": [
      `${hi}congratulations — we heard the happy news! That ring is about to be in a hundred close-up photos, so let ${salon} make sure your nails are ready for their moment: ${look}, done this week while the announcement photos are fresh.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}she said yes — congratulations from all of us at ${salon}! Everyone will be zooming in on that hand, so come in for ${service} in ${look} and let the ring shine next to a fresh set.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Just engaged? Congratulations! ${salon} would love to do your first ring-photo set: ${look} that photographs beautifully next to the ring, no filter needed.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "photos-party": [
      `${hi}engagement season is busy enough — let ${salon} handle the nails ${photoMoment}. Book ${service} in ${look} a few days ahead so the set is fresh, not rushed, and try your wedding-day look early while there is no pressure.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}getting ready ${photoMoment}? A fresh set photographs better than a week-old one, so time your ${service} close to the day — ${salon} will match ${look} to your outfit and your ring.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one less thing to plan: your nails ${photoMoment}. ${salon} can seat you and your favorite person side by side for ${service}, and we will note the look you love so wedding week is easy later.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "planning-rhythm": [
      `${hi}congratulations again — now the fun planning starts. Keep your nails photo-ready the whole way with your usual rhythm at ${salon}, and when the big day gets close we will line up chairs for your whole party side by side. No rush, no pressure — just your salon home until then.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}from ring photos to the aisle, ${salon} would love to be your nail home. Stay on your regular cycle for ${service}, try a look or two along the way, and save the wedding-week chairs with us when you are ready.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}planning a wedding is a marathon — your nails can be the easy part. Book your next ${service} at ${salon} before you leave each time, and your set stays fresh for every fitting, shower and photo between now and the big day.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
