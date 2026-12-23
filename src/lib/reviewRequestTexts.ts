/**
 * Free Google review request text generator (public funnel tool).
 * Reviews decide who calls: BrightLocal's 2026 survey (1,002 US adults)
 * found 47% of consumers skip businesses with fewer than 20 reviews and
 * 31% insist on 4.5+ stars, and Local Falcon's Q4 2025 grid scans put
 * the median nail salon in Google's 3-pack at 274 reviews. Happy
 * clients rarely review unprompted — the win is asking every client
 * the same way, a few hours after the visit while it is fresh, with a
 * direct review link, then one gentle reminder days later and stop.
 * Honest by construction: the same ask for everyone (no gating), no
 * incentive/discount/gift for a review, never a 5-star plea — all of
 * which Google policy and the FTC ban. The link is only ever what the
 * owner typed; blank asks her to search the salon on Google instead of
 * inventing a link. Pure templates: no AI cost, no signup.
 */

export const REVIEW_REQUEST_MOMENTS = [
  { value: "same-day", label: "Same day — a few hours after" },
  { value: "regular", label: "Longtime regular — never asked" },
  { value: "one-reminder", label: "One gentle reminder — then stop" },
] as const;

export type ReviewRequestMoment = (typeof REVIEW_REQUEST_MOMENTS)[number]["value"];

export function isReviewRequestMoment(value: string): value is ReviewRequestMoment {
  return REVIEW_REQUEST_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ReviewRequestTextInput {
  salon: string;
  /** Optional first name — a named text feels personal, not blasted. */
  clientName?: string;
  /** What she had done, in the owner's words, e.g. "gel-X set". */
  service?: string;
  /** Owner's own Google review link — never invented when left blank. */
  reviewLink?: string;
  moment: ReviewRequestMoment;
  seed?: number;
}

/** Three copy-ready review request texts matched to the moment. */
export function buildReviewRequestTexts(input: ReviewRequestTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const service = clean(input.service ?? "", 60);
  const link = clean(input.reviewLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const visit = service ? `your ${service}` : "your visit";
  const where = link
    ? ` ${link}`
    : ` Just search ${salon} on Google and tap "Write a review".`;

  const banks: Record<ReviewRequestMoment, string[]> = {
    "same-day": [
      `${hi} Thank you for coming to ${salon} today 💅 If you have a minute, an honest Google review of ${visit} helps other clients find us:${where}`,
      `${hi} ${salon} here — hope you're loving ${visit}! Would you share how it went in a quick Google review? It means the world to our small team:${where}`,
      `${hi} Thanks for trusting ${salon} with ${visit} today. Small salons live on word of mouth — a short, honest review helps more than you know:${where}`,
    ],
    regular: [
      `${hi} We're so grateful you've been coming to ${salon} all this time 💅 If you've never left us a Google review, we'd love an honest one about ${visit}:${where}`,
      `${hi} Thank you for being one of ${salon}'s regulars. New clients find us through reviews from clients like you — would you share your experience on Google?${where}`,
      `${hi} ${salon} here — clients like you keep our chairs full. If you have a minute, an honest Google review helps the next client choose us with confidence:${where}`,
    ],
    "one-reminder": [
      `${hi} Just floating this back up in case it got buried 💅 If you have a minute, an honest Google review of ${visit} at ${salon} would mean a lot:${where} Thanks either way!`,
      `${hi} One gentle reminder from ${salon} — we'd still love to hear how ${visit} went on Google:${where} No worries at all if now isn't a good time.`,
      `${hi} Hope you're still loving ${visit}! A quick, honest Google review helps other clients find ${salon}:${where} Thank you!`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
