import { PLANS } from "./plans.ts";

/**
 * Honest per-competitor comparison pages. Owners search "GlossGenius
 * alternative", "Fresha fees", "Vagaro pricing" at the exact moment they are
 * ready to pay for software — these pages meet that search with real public
 * pricing, credit where the booking suite is genuinely good, and the one
 * point that matters: Polisha is the marketing layer that sits alongside
 * the calendar they already have, not another migration.
 *
 * Competitor figures are their public US list prices as listed in late
 * 2026; every page tells readers to check the vendor's own site. No
 * invented stats, no fake reviews, no disparagement.
 */

export interface ComparisonRow {
  label: string;
  them: string;
  us: string;
}

export interface CostLine {
  label: string;
  monthly: number;
}

export interface Comparison {
  slug: string;
  name: string;
  /** Search-intent title, e.g. "Polisha AI vs GlossGenius". */
  title: string;
  description: string;
  headline: string;
  intro: string;
  /** What they genuinely do well — said plainly. */
  goodAt: string[];
  /** Where owners feel the gap Polisha fills. */
  gaps: string[];
  rows: ComparisonRow[];
  /** Worked example of a typical monthly bill, from public list prices. */
  costExampleTitle: string;
  costLines: CostLine[];
  costNote: string;
  /**
   * "stack" (default): lines add up, e.g. booking suite + Polisha.
   * "alternative": lines are either/or prices and must not be totalled.
   */
  costMode?: "stack" | "alternative";
  /** Where competitor pricing was checked, shown verbatim on the page. */
  sourceNote?: string;
  faqs: { q: string; a: string }[];
}

const starter = PLANS.find((plan) => plan.id === "starter");
export const POLISHA_PRICE = starter ? starter.price : 19;

const SHARED_ROWS: ComparisonRow[] = [
  {
    label: "Weekly posts written for you",
    them: "Templates you fill in yourself",
    us: "One click: a week of posts in your services, prices and voice",
  },
  {
    label: "Fill today's empty chairs",
    them: "Calendar shows the gap; filling it is on you",
    us: "Same-day post + story + text bundle, ready in minutes",
  },
  {
    label: "Bring regulars back on cycle",
    them: "Appointment reminders once they book",
    us: "Due-for-a-fill list with batch rebook messages before they drift",
  },
  {
    label: "Google reviews",
    them: "Varies by plan and add-on",
    us: "Counter card, review-request text and thank-you post included",
  },
  {
    label: "Vietnamese interface",
    them: "No",
    us: "Yes — you work in Vietnamese, clients read natural English",
  },
  {
    label: "Switching cost",
    them: "Migration of clients, services and staff",
    us: "None — Polisha works alongside your current system",
  },
];

export const COMPARISONS: Comparison[] = [
  {
    slug: "polisha-vs-glossgenius",
    name: "GlossGenius",
    title: "Polisha AI vs GlossGenius — Do You Need Both?",
    description:
      "GlossGenius runs your booking and payments from $24/month. Polisha AI is the $19/month marketing layer that fills the calendar: weekly posts, empty-chair promos, rebook reminders and Google reviews. No migration.",
    headline: "GlossGenius runs your calendar. Polisha fills it.",
    intro:
      "GlossGenius is a polished booking and payments platform, and plenty of nail salons are happy on it. What it does not do is write your posts every week, chase a slow Tuesday, or text a regular who is due for a fill before she quietly tries the salon down the street. That marketing work is the whole job of Polisha AI — and it sits next to GlossGenius, not instead of it.",
    goodAt: [
      "Login-free booking clients actually finish",
      "Flat, predictable pricing with no marketplace commission",
      "Clean payments and a booking page that looks premium",
    ],
    gaps: [
      "Waitlist, forms and Google booking sit on the Gold tier ($48/month billed annually, $56 monthly) — double the Standard price",
      "No weekly content written for you; posting is still your homework",
      "Nothing that spots a regular drifting past her 2–3 week cycle and brings her back",
    ],
    rows: [
      {
        label: "Main job",
        them: "Booking, payments, POS",
        us: "Marketing that fills chairs",
      },
      {
        label: "Price",
        them: "Standard $24/month billed annually ($28 monthly); Gold $48/$56",
        us: `$${POLISHA_PRICE}/month, 14-day free trial, cancel anytime`,
      },
      ...SHARED_ROWS,
    ],
    costExampleTitle: "What a small salon typically pays",
    costLines: [
      { label: "GlossGenius Standard (annual billing)", monthly: 24 },
      { label: "Polisha AI Starter (the marketing layer)", monthly: POLISHA_PRICE },
    ],
    costNote:
      "Together that is less than GlossGenius Gold alone — and Gold still leaves the weekly posting and rebook chasing to you. One regular who comes back instead of drifting covers Polisha for the month.",
    faqs: [
      {
        q: "Do I have to leave GlossGenius to use Polisha AI?",
        a: "No. Polisha is built to work alongside your booking software. Keep GlossGenius for the calendar and card payments; Polisha writes the posts, empty-chair promos and rebook messages that put clients into that calendar.",
      },
      {
        q: "Is Polisha AI a GlossGenius alternative?",
        a: "Only for the marketing part. If you need booking, payments or POS, GlossGenius does that and Polisha does not. If your calendar works fine but your chairs sit empty on weekdays and nobody posts consistently, that is the gap Polisha fills for $19/month.",
      },
      {
        q: "Can Polisha post to my Instagram and Facebook?",
        a: "Yes, with your permission: connect your accounts, approve each post, and Polisha publishes it for you. You can also copy any caption and post it yourself — approval always stays with you.",
      },
    ],
  },
  {
    slug: "polisha-vs-fresha",
    name: "Fresha",
    title: "Polisha AI vs Fresha — Fees, and the Marketing Fresha Doesn't Do",
    description:
      "Fresha charges $19.95/month solo or $14.95 per team member, plus 20% on new marketplace clients. Polisha AI is a flat $19/month marketing layer — weekly posts, rebook reminders, Google reviews — with no per-chair fee and no commission.",
    headline: "Fresha charges per chair and per new client. Polisha is one flat $19.",
    intro:
      "Fresha built its name as the free salon app. That era is over: today it is $19.95/month for a solo owner or $14.95 per bookable team member, plus a 20% fee (minimum $6) on new clients who book through its marketplace. For a six-chair salon the subscription alone is about $90/month before a single marketplace fee. Polisha AI takes the opposite shape: one flat $19/month for the marketing that fills chairs you already have, no per-chair meter, no cut of your clients.",
    goodAt: [
      "A large consumer marketplace that can surface new clients",
      "Clean calendar and a well-known name clients recognise",
      "Free migration help when you switch to them",
    ],
    gaps: [
      "Per-member pricing grows with every chair you add — six chairs ≈ $89.70/month before fees",
      "20% of a new client's first visit, even when she found you herself and booked through your link",
      "Marketplace exposure cuts both ways: your regulars see competing salons next to you",
      "Weekly posts, slow-day promos and rebook chasing are still manual work",
    ],
    rows: [
      {
        label: "Main job",
        them: "Booking marketplace, calendar, payments",
        us: "Marketing that fills chairs",
      },
      {
        label: "Price",
        them: "$19.95/month solo, or $14.95 per team member + 20% new-client fee",
        us: `$${POLISHA_PRICE}/month flat, 14-day free trial, no commission`,
      },
      ...SHARED_ROWS,
    ],
    costExampleTitle: "What a six-chair salon typically pays",
    costLines: [
      { label: "Fresha Team: 6 members × $14.95", monthly: 6 * 14.95 },
      { label: "Polisha AI Starter (flat, any team size)", monthly: POLISHA_PRICE },
    ],
    costNote:
      "That Fresha figure is before the 20% marketplace fee on new clients. Polisha never takes a cut of a client — the regulars you win back are yours, and the price does not rise when you hire another tech.",
    faqs: [
      {
        q: "Do I have to leave Fresha to use Polisha AI?",
        a: "No. Keep Fresha for booking if it works for you. Polisha adds the marketing layer Fresha does not write for you: a week of posts in one click, same-day empty-chair promos, rebook reminders for regulars due for a fill, and a Google review kit.",
      },
      {
        q: "Does Polisha charge per team member or take commission?",
        a: "Neither. Starter is a flat $19/month whether you have two chairs or ten, and Polisha never takes a percentage of a client's visit. Your clients and your revenue stay yours.",
      },
      {
        q: "I joined Fresha when it was free. Is Polisha cheaper?",
        a: "They do different jobs, so compare the marketing part: Fresha's marketing messages are metered beyond a free allowance, and the writing is still yours. Polisha writes the content for a flat $19/month and works next to whatever calendar you keep.",
      },
    ],
  },
  {
    slug: "polisha-vs-vagaro",
    name: "Vagaro",
    title: "Polisha AI vs Vagaro — Add-Ons vs One Flat Marketing Price",
    description:
      "Vagaro starts around $30/month, then text marketing, forms and a branded app are paid add-ons. Polisha AI is one flat $19/month for weekly posts, empty-chair campaigns, rebook reminders and Google reviews — alongside Vagaro, no migration.",
    headline: "Vagaro sells marketing back to you as add-ons. Polisha is one flat $19.",
    intro:
      "Vagaro is a broad, capable salon platform — and a familiar bill shape: a base plan around $30/month, then text marketing from $20/month, forms $10/month, a branded app $100/month, payroll on top. Owners who only wanted help filling slow weekdays end up assembling a stack of add-ons and still writing every post themselves. Polisha AI is the single flat layer for that one job: content and campaigns that bring clients back, next to the Vagaro calendar you already run.",
    goodAt: [
      "Broad feature set: booking, POS, payroll, multi-location",
      "A commission-free marketplace for discovery",
      "Pay-as-you-go add-ons if you only need one extra feature",
    ],
    gaps: [
      "Text marketing, forms and the branded app are separate monthly add-ons on top of the base plan",
      "Clients must create an account before booking, which adds friction",
      "Templates still leave the weekly writing, slow-day promos and rebook chasing to you",
    ],
    rows: [
      {
        label: "Main job",
        them: "Booking, POS, payroll, marketplace",
        us: "Marketing that fills chairs",
      },
      {
        label: "Price",
        them: "From ~$30/month + add-ons (text marketing from $20, forms $10)",
        us: `$${POLISHA_PRICE}/month flat, 14-day free trial, everything included`,
      },
      ...SHARED_ROWS,
    ],
    costExampleTitle: "What the marketing stack typically costs",
    costLines: [
      { label: "Vagaro base plan (list price)", monthly: 30 },
      { label: "Vagaro text marketing add-on (from)", monthly: 20 },
      { label: "Polisha AI Starter (posts + campaigns + reviews)", monthly: POLISHA_PRICE },
    ],
    costNote:
      "Keep Vagaro for the calendar and POS. Polisha replaces the add-on stack and the blank-page problem for less than the text-marketing add-on alone — one returning regular covers the month.",
    faqs: [
      {
        q: "Do I have to leave Vagaro to use Polisha AI?",
        a: "No. Polisha works alongside Vagaro: Vagaro keeps the calendar, POS and payroll; Polisha writes the weekly posts, empty-chair promos and rebook messages that fill that calendar. No client migration, no retraining staff.",
      },
      {
        q: "How is Polisha different from Vagaro's text marketing add-on?",
        a: "The add-on sends messages you still have to write, on top of your base plan. Polisha writes the content for you — posts, stories, texts and review requests in your services and prices — for one flat $19/month, and you approve everything before it goes out.",
      },
      {
        q: "Can Polisha post to my Instagram and Facebook?",
        a: "Yes, with your permission: connect your accounts, approve each post, and Polisha publishes it for you. Copy-and-post yourself is always an option too.",
      },
    ],
  },
  {
    slug: "polisha-vs-benadep",
    name: "Benadep",
    title: "Polisha AI vs Benadep — $19 Flat or a $39 AI Workspace?",
    description:
      "Benadep's AI Marketing plan is $39/month or $390/year, with BenaPro at $199/month (checked Dec 22, 2026). Polisha AI is a flat $19/month marketing layer — weekly posts, empty-chair promos, rebook reminders, Google reviews — alongside the POS you already run, 0% commission.",
    headline: "Benadep sells a workspace. Polisha sells the marketing, flat $19.",
    intro:
      "Benadep is one of the closest things to Polisha built for Vietnamese nail salons: an AI marketing workspace, $39/month or $390/year for AI Marketing, and a much bigger BenaPro tier at $199/month. If you want that broader workspace, it is a real option and this page will not pretend otherwise. Polisha AI makes a narrower promise for half the monthly price: the posts, slow-day promos, rebook reminders and review requests that fill chairs, in 1–3 taps, next to the POS and calendar you already have. No migration, no commission on your clients.",
    goodAt: [
      "Built for Vietnamese nail salons, not adapted from a generic salon tool",
      "AI marketing inside a broader workspace if you want more than content",
      "Annual option ($390/year) if you prefer to pay once",
    ],
    gaps: [
      "AI Marketing at $39/month is double Polisha's flat $19 for the marketing job",
      "The next step up, BenaPro at $199/month, is a big jump for a small salon",
      "A broader workspace is more to learn when all you need is posts written, chairs filled and regulars reminded",
    ],
    rows: [
      {
        label: "Main job",
        them: "AI marketing workspace for nail salons",
        us: "Marketing layer that fills chairs, alongside your POS",
      },
      {
        label: "Price",
        them: "AI Marketing $39/month or $390/year; BenaPro $199/month",
        us: `$${POLISHA_PRICE}/month flat, 14-day free trial, cancel anytime`,
      },
      {
        label: "Commission on your clients",
        them: "Check their current terms",
        us: "0% — your clients and revenue stay yours",
      },
      {
        label: "Weekly posts written for you",
        them: "AI marketing content in their workspace",
        us: "One click: a week of posts in your services, prices and voice",
      },
      {
        label: "Fill today's empty chairs",
        them: "Marketing tools in the workspace",
        us: "Same-day post + story + text bundle, ready in minutes",
      },
      {
        label: "Bring regulars back on cycle",
        them: "Depends on tier and setup",
        us: "Due-for-a-fill list, one-tap segments, batch rebook messages",
      },
      {
        label: "Consent before marketing",
        them: "Check their current terms",
        us: "Per-channel consent (SMS/email separate), only confirmed clients are messaged",
      },
      {
        label: "Vietnamese interface",
        them: "Vietnamese-focused product",
        us: "Yes — you work in Vietnamese, clients read natural English",
      },
      {
        label: "Switching cost",
        them: "Adopting a new workspace",
        us: "None — keep your POS and calendar, Polisha sits alongside",
      },
    ],
    costExampleTitle: "The marketing job, priced two ways",
    costMode: "alternative",
    costLines: [
      { label: "Benadep AI Marketing (monthly billing)", monthly: 39 },
      { label: "Polisha AI Starter (flat, any team size)", monthly: POLISHA_PRICE },
    ],
    costNote:
      "These are alternatives for the marketing job, not a stack — you would not pay both. The $20/month difference is $240 a year. If Benadep's broader workspace earns that back for your salon, keep it; if you only need chairs filled and regulars back, one returning regular covers Polisha for the month.",
    sourceNote:
      "Benadep pricing checked December 22, 2026 at workspace.benadep.com/ai-marketing-suite and workspace.benadep.com/benapro; check their site for current figures. Polisha AI is not affiliated with Benadep.",
    faqs: [
      {
        q: "Is Benadep a good product?",
        a: "It is a serious, Vietnamese-focused AI workspace for nail salons, and owners who want that breadth should compare it fairly. Polisha's case is narrower: the marketing outcomes — posts, empty-chair promos, rebook reminders, reviews — for a flat $19/month with 1–3 taps per job.",
      },
      {
        q: "Do I have to switch my POS to use Polisha AI?",
        a: "No. Polisha works alongside the POS and booking system you already run. Keep them for payments and the calendar; Polisha adds the marketing layer on top, with 0% commission on your clients.",
      },
      {
        q: "What does Polisha do that a workspace still leaves to me?",
        a: "Polisha is built around owner approval in 1–3 taps: approve the week's posts, approve the slow-day bundle, approve the rebook batch. Consent is tracked per channel, so reminders only go to clients who agreed to that channel.",
      },
    ],
  },
  {
    slug: "polisha-vs-gostartop",
    name: "GoStarTop",
    title: "Polisha AI vs GoStarTop — Inbox Help, or Filling Chairs?",
    description:
      "GoStarTop is free for 3 Facebook Pages, Unlimited $10/month with Vietnamese-to-English inbox help (checked Dec 22, 2026). Polisha AI is $19/month for what happens after the inbox: weekly posts, empty-chair promos, rebook reminders and Google reviews. 0% commission, no POS switch.",
    headline: "GoStarTop helps you answer. Polisha helps you fill chairs.",
    intro:
      "GoStarTop solves a real problem well: Facebook Page inboxes for nail and lash salons, with Vietnamese-to-English help, free for up to 3 Pages and $10/month for Unlimited. If inbox replies are your only bottleneck, take the free plan — honestly, it is cheaper than Polisha. Polisha AI starts where the inbox ends: the weekly posts that create demand, the same-day promo that fills a slow Tuesday, the rebook reminder that brings a regular back on cycle, and the review kit that turns happy clients into Google proof. Many salons will keep GoStarTop for messages and add Polisha for growth; the two sit alongside each other and your POS.",
    goodAt: [
      "Free for up to 3 Facebook Pages — hard to beat on price",
      "Vietnamese-to-English inbox help for owner-operators",
      "Unlimited at $10/month if you run many Pages",
    ],
    gaps: [
      "Answering messages does not create demand: no weekly posts written for you",
      "Nothing spots a regular drifting past her fill cycle and brings her back",
      "No empty-chair campaign or Google review system for slow days",
    ],
    rows: [
      {
        label: "Main job",
        them: "Facebook inbox management with VI→EN help",
        us: "Marketing that fills chairs, alongside your POS",
      },
      {
        label: "Price",
        them: "Free up to 3 Pages; Unlimited $10/month",
        us: `$${POLISHA_PRICE}/month flat, 14-day free trial, cancel anytime`,
      },
      {
        label: "Commission on your clients",
        them: "None on inbox plans",
        us: "0% — your clients and revenue stay yours",
      },
      {
        label: "Weekly posts written for you",
        them: "Not the product's job",
        us: "One click: a week of posts in your services, prices and voice",
      },
      {
        label: "Fill today's empty chairs",
        them: "You still write the promo yourself",
        us: "Same-day post + story + text bundle, ready in minutes",
      },
      {
        label: "Bring regulars back on cycle",
        them: "Only when they message you first",
        us: "Due-for-a-fill list, one-tap segments, batch rebook messages",
      },
      {
        label: "Google reviews",
        them: "Not the product's job",
        us: "Counter card, review-request text and thank-you post included",
      },
      {
        label: "Consent before marketing",
        them: "Replies inside Facebook's rules",
        us: "Per-channel consent (SMS/email separate), only confirmed clients are messaged",
      },
      {
        label: "Vietnamese interface",
        them: "Vietnamese-to-English inbox help",
        us: "Yes — you work in Vietnamese, clients read natural English",
      },
    ],
    costExampleTitle: "What the pair typically costs",
    costLines: [
      { label: "GoStarTop Unlimited (inbox, many Pages)", monthly: 10 },
      { label: "Polisha AI Starter (posts + rebook + reviews)", monthly: POLISHA_PRICE },
    ],
    costNote:
      "On the free GoStarTop plan the pair is just Polisha's $19. Either way there is no per-chair fee and no commission: one regular who comes back instead of drifting covers Polisha for the month.",
    sourceNote:
      "GoStarTop pricing checked December 22, 2026 at inbox.gostartop.com; check their site for current figures. Polisha AI is not affiliated with GoStarTop.",
    faqs: [
      {
        q: "GoStarTop is free. Why pay for Polisha?",
        a: "If answering Facebook messages is your whole problem, you should not — use the free plan. Polisha is for the next problem: chairs sitting empty on weekdays, nobody posting consistently, and regulars quietly drifting to another salon. That growth work is the $19.",
      },
      {
        q: "Can I use GoStarTop and Polisha together?",
        a: "Yes. Keep GoStarTop for the inbox and your current POS for payments; Polisha sits alongside both and writes the posts, promos and rebook reminders. Nothing to migrate.",
      },
      {
        q: "Does Polisha take a cut of new clients?",
        a: "No. Starter is a flat $19/month and Polisha never takes a percentage of a client's visit, unlike marketplace booking platforms that charge 20–30% on new clients.",
      },
    ],
  },
];

export function getComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find((comparison) => comparison.slug === slug);
}

export function comparisonTotal(comparison: Comparison): number {
  return comparison.costLines.reduce((sum, line) => sum + line.monthly, 0);
}

export function formatMoney(value: number): string {
  return `$${value.toFixed(2).replace(/\.00$/, "")}`;
}
