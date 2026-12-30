/**
 * Free "quinceañera" text generator (public funnel).
 * Research 29/12/2026: salon pages updated in the last weeks
 * treat the quinceañera court as its own group booking, not a
 * birthday with extras — the honoree, her damas and mom are
 * photographed together all day, the set is matched to the
 * dress (bring a swatch, photo or ribbon), groups of five or
 * more book three to five weeks ahead with one contact person
 * and a base style agreed before the day, and the set itself
 * lands one to three days before the celebration so it is
 * fresh for the church, the photos and the last waltz.
 * Social is full of quince sets — long, dress-matched, 3D art
 * and rhinestones — so families plan the look months out and
 * January planning season is when the salon gets picked.
 * Distinct from bridal party (wedding-week group), prom (one
 * school night) and birthday (one guest of honor): here mom
 * usually books and pays, the whole court sits side by side,
 * and one morning can fill a row of chairs at full price.
 * Honest by construction: look, court, service, perk and
 * times are only the owner's own choices — blanks stay
 * neutral, templates never invent a date, price, slot or
 * scarcity, never offer a blanket or % discount (every
 * discount dollar comes out of the owner share while techs
 * are paid on the original service total), and never suggest
 * a deposit, prepaid plan, membership or gift card; everyone
 * pays at the salon on the day. Family-welcome by
 * construction: copy speaks to the family planning the day,
 * never mentions alcohol, and only goes to a family who
 * shared their news or asked to hear from the salon. Pure
 * templates: no AI cost, no signup.
 */

export const QUINCEANERA_MOMENTS = [
  { value: "planning-invite", label: "Family is planning — win the court early" },
  { value: "court-booking", label: "Book the damas + mom side by side" },
  { value: "week-of", label: "Celebration week — fresh set, confirm the court" },
] as const;

export type QuinceaneraMoment = (typeof QUINCEANERA_MOMENTS)[number]["value"];

export function isQuinceaneraMoment(value: string): value is QuinceaneraMoment {
  return QUINCEANERA_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface QuinceaneraInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen quince look, e.g. "dress-matched blush with rhinestones". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen court phrasing, e.g. "her damas and mom". Blank = neutral. */
  courtPlan?: string;
  /** Owner-chosen service. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost family perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: QuinceaneraMoment;
  seed?: number;
}

/** Three copy-ready quinceañera texts matched to the moment. */
export function buildQuinceaneraTexts(input: QuinceaneraInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const lookPlan = clean(input.lookPlan ?? "", 70);
  const courtPlan = clean(input.courtPlan ?? "", 60);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const look = lookPlan || "a set matched to her dress";
  const court = courtPlan || "the whole court";
  const service = servicePlan || "a fresh set";
  const perkLine = perkPlan ? ` A little celebration treat from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chairs are yours.`
    : " Reply with a day that suits your family and we will hold the chairs.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<QuinceaneraMoment, string[]> = {
    "planning-invite": [
      `${hi}planning a quinceañera? Congratulations to your family! ${salon} would love to do her nails — bring a photo or swatch of the dress and we will match ${look} to it, then line up chairs for ${court} side by side. Groups book a few weeks ahead, so the earlier we plan together, the calmer celebration week feels.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}her quinceañera is coming — her nails will be in every photo, from the ceremony to the last waltz. Let ${salon} plan it with you: a trial of ${look} while there is no rush, then the full court booked together for celebration week.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Quinceañera coming up in your family? ${salon} seats ${court} side by side, matches the set to her dress, and keeps one contact person for the whole plan so nothing gets lost. Start with a visit to try ${look} and pick the celebration-week chairs together.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "court-booking": [
      `${hi}ready to book the quinceañera court? ${salon} can seat ${court} side by side for ${service}, with her set in ${look} and a softer matching look for everyone else. Agree the base style before the day and bring dress photos — we will handle the rest.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one morning, whole court done: book ${court} together at ${salon} so everyone finishes at the same time, photo-ready. Her nails get ${look}; mom and the damas get clean, matching sets that let her shine.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}let ${salon} take the nails off your planning list. Tell us how many chairs ${court} needs, send a dress photo so we can match ${look}, and we will hold the row together for ${service} a few days before the celebration.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "week-of": [
      `${hi}celebration week is here — time for the fresh set. Book her ${service} in ${look} one to three days before the big day at ${salon} so it is flawless for the ceremony, the photos and the dancing, with ${court} beside her.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}almost quinceañera day! A fresh set photographs better than a week-old one, so let ${salon} finish ${court} close to the day — her dress-matched set first, everyone else matching softly around her.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one last detail for her big day: nails. ${salon} will confirm every chair for ${court}, match ${look} to the dress one final time, and send your family out together, ready for every photo.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
