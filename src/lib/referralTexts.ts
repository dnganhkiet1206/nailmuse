/**
 * Free referral text generator (public funnel tool).
 * A referred client arrives with trust already built — research
 * (Dec 2026) keeps finding referrals the cheapest, longest-staying
 * new-client channel for salons, yet most owners never ask on a
 * system. The ask that works is timed, not blasted: 24–48 hours
 * after a visit, when friends are complimenting the new set, with a
 * ready-to-forward line and a small thank-you for BOTH sides. Three
 * moments: the compliment-window ask, bring-a-friend together (two
 * chairs, one text), and the thank-you when the friend books — the
 * loop-closer that makes her refer again. Pure templates: no AI
 * cost, no signup, the perk is enjoyed in the chair and paid at the
 * salon — never prepaid, never a package or gift card to buy, and
 * the perk amount is the owner's own words, never invented here.
 */

export const REFERRAL_MOMENTS = [
  { value: "compliment-window", label: "Day after her visit — the ask" },
  { value: "bring-a-friend", label: "Bring a friend — two chairs" },
  { value: "thank-you", label: "Her friend booked — thank her" },
] as const;

export type ReferralMoment = (typeof REFERRAL_MOMENTS)[number]["value"];

export function isReferralMoment(value: string): value is ReferralMoment {
  return REFERRAL_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ReferralTextInput {
  salon: string;
  /** Optional first name — a referral ask should feel personal, not blasted. */
  clientName?: string;
  /** The owner's own thank-you for both sides, e.g. "a free accent nail" — never invented; a low-cost perk beats a discount the owner absorbs alone. */
  perk?: string;
  /** The friend's first name, for the thank-you moment. */
  friendName?: string;
  /** Two real open times, e.g. "Thu 2pm or Fri 11am" — specificity books. */
  openTimes?: string;
  bookingLink?: string;
  moment: ReferralMoment;
  seed?: number;
}

/** Three copy-ready referral texts matched to the moment. */
export function buildReferralTexts(input: ReferralTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const perk = clean(input.perk ?? "", 60);
  const friend = clean(input.friendName ?? "", 30);
  const times = clean(input.openTimes ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const gift = perk || "a little thank-you treat";
  const herFriend = friend || "your friend";
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save the chairs.";
  // Naming the referrer at booking is the tracking system — no app needed.
  const mention = name
    ? ` Tell her to mention your name, ${name}, when she books so we can thank you both.`
    : " Tell her to mention your name when she books so we can thank you both.";

  const banks: Record<ReferralMoment, string[]> = {
    "compliment-window": [
      `${hi} ${salon} here 💅 Hope you're still loving your set! If a friend asks who did your nails, send her our way — you both get ${gift} when she books her first visit.${mention}${when}${book}`,
      `${hi} Quick thank-you from ${salon}: know someone who'd love a fresh set? Forward her this text and you both enjoy ${gift} — her first visit, your next one.${mention}${when}${book}`,
      `${hi} ${salon} here — the best compliment is a friend in the next chair. Invite one this week and ${gift} is on us for both of you.${mention}${when}${book}`,
    ],
    "bring-a-friend": [
      `${hi} Girls' day at ${salon} 💅 Bring a friend and you both get ${gift} — two chairs side by side, catch-up included.${when}${book}`,
      `${hi} ${salon} here: book together with a friend and ${gift} is on us for each of you. Same time, same salon, double the fun.${when}${book}`,
      `${hi} Double the fun at ${salon} — come with a friend, sit side by side, and each of you enjoys ${gift}. Tag your nail date.${when}${book}`,
    ],
    "thank-you": [
      `${hi} ${salon} here 💅 ${herFriend} just booked with us — thank you for sending her! ${gift} is waiting for you at your next visit, on us.${when}${book}`,
      `${hi} You did it — ${herFriend} booked her first visit at ${salon}. As our thank-you, ${gift} is yours next time you're in the chair.${when}${book}`,
      `${hi} Thank you from ${salon}! ${herFriend} is on our book because of you, so ${gift} is on us at your next set. See you soon.${when}${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
