/**
 * Free "baby shower" text generator (public funnel).
 * Research 29/12/2026: salon group-booking pages updated in
 * recent weeks list baby showers as their own group occasion,
 * not a birthday with a theme — the mom-to-be is the guest of
 * honor, a host usually organizes for her, friends sit side by
 * side in pedicure chairs, soft pastels match the shower
 * theme, and small groups book one to two weeks ahead (larger
 * groups earlier) with guest count and services agreed before
 * the day. Social is full of gender-reveal and baby-shower
 * sets, so the look is planned, not walked in. Distinct from
 * bridal party (wedding-week group), quinceanera (family
 * court) and Mother's Day (mom-and-me pair): here one host
 * books a row of chairs around one mom-to-be, year-round —
 * exactly the weekday/weekend block that fills quiet January
 * chairs at full price. Comfort first by construction: copy
 * invites her to tell the tech she is expecting and to check
 * with her doctor if she has any concerns, never claims
 * products are pregnancy-safe, never mentions alcohol, and
 * only goes to a host or mom-to-be who shared the news or
 * asked to hear from the salon. Honest by construction: look,
 * group, service, perk and times are only the owner's own
 * choices — blanks stay neutral, templates never invent a
 * date, price, slot or scarcity, never offer a blanket or %
 * discount (every discount dollar comes out of the owner
 * share while techs are paid on the original service total),
 * and never suggest a deposit, prepaid plan, membership or
 * gift card; everyone pays at the salon on the day. Pure
 * templates: no AI cost, no signup.
 */

export const BABY_SHOWER_MOMENTS = [
  { value: "host-invite", label: "Host is planning — win the shower early" },
  { value: "group-booking", label: "Book mom-to-be + friends side by side" },
  { value: "week-of", label: "Shower week — confirm chairs, comfort first" },
] as const;

export type BabyShowerMoment = (typeof BABY_SHOWER_MOMENTS)[number]["value"];

export function isBabyShowerMoment(value: string): value is BabyShowerMoment {
  return BABY_SHOWER_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface BabyShowerInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen shower look, e.g. "soft pastel with a tiny bow accent". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen group phrasing, e.g. "mom-to-be and her closest friends". Blank = neutral. */
  groupPlan?: string;
  /** Owner-chosen service. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost host/mom perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: BabyShowerMoment;
  seed?: number;
}

/** Three copy-ready baby-shower texts matched to the moment. */
export function buildBabyShowerTexts(input: BabyShowerInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const lookPlan = clean(input.lookPlan ?? "", 70);
  const groupPlan = clean(input.groupPlan ?? "", 60);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const look = lookPlan || "a soft set matched to the shower theme";
  const group = groupPlan || "mom-to-be and her favorite people";
  const service = servicePlan || "a gentle mani-pedi";
  const perkLine = perkPlan ? ` A little celebration treat from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chairs are yours.`
    : " Reply with a day that suits your group and we will hold the chairs.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<BabyShowerMoment, string[]> = {
    "host-invite": [
      `${hi}planning a baby shower? Congratulations to your family! ${salon} would love to pamper ${group} side by side — ${look} for her, soft matching colors for everyone else. Groups book a week or two ahead, so one message now takes the nails off your planning list.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}a baby shower is coming — her nails will be in every photo, holding gifts and cake. Let ${salon} plan it with you: comfortable chairs for ${group}, ${look} for the guest of honor, and one contact person so the host can just enjoy the day.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Baby shower coming up for someone you love? ${salon} seats ${group} together, matches ${look} to your theme, and keeps the plan simple — tell us the guest count and we will line up the row.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "group-booking": [
      `${hi}ready to book the baby shower chairs? ${salon} can seat ${group} side by side for ${service}, with ${look} for mom-to-be. Tell us how many guests and what each person wants before the day, and we will have every chair ready together.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one relaxed morning, whole group done: book ${group} together at ${salon} so everyone finishes at the same time, photo-ready for the shower. Her set gets ${look}; friends get clean, soft colors that let her shine.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}let ${salon} take the nails off the shower checklist. Send us the guest count for ${group} and a theme photo so we can match ${look}, and we will hold the row for ${service} — comfortable chairs, unhurried pace, everyone together.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "week-of": [
      `${hi}shower week is here — time to confirm the chairs. ${salon} has ${group} together for ${service}, with ${look} for mom-to-be. Please tell your tech she is expecting so we can keep her comfortable, and check with her doctor first if she has any concerns.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}almost baby shower day! A fresh, soft set photographs beautifully with the theme, so let ${salon} finish ${group} close to the day — her ${look} first, friends matching gently around her, no rush and plenty of breaks.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one last detail for the shower: nails. ${salon} will confirm every chair for ${group}, match ${look} to the theme one final time, and send your group out together, relaxed and ready for every photo.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
