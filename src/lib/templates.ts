import type {
  CampaignInput,
  CalendarInput,
  GeneratedCampaign,
  GeneratedPost,
  GeneratedReviewReply,
  Profile,
  ReviewReplyInput,
} from "./types";
import type { CampaignTypeValue, GoalValue, Platform } from "./options";
import { dayLabelFor } from "./dates.ts";

const FORMATS_BY_PLATFORM: Record<string, string[]> = {
  Instagram: ["Reel", "Carousel", "Single image", "Carousel", "Reel"],
  Facebook: ["Single image", "Carousel", "Reel"],
  TikTok: ["Short video"],
  "Google Business Profile": ["Google update"],
};

const BEST_TIME: Record<string, string> = {
  Instagram: "7:00 PM",
  Facebook: "12:00 PM",
  TikTok: "8:00 PM",
  "Google Business Profile": "10:00 AM",
};

const BASE_TAGS = [
  "#nails",
  "#nailart",
  "#naildesign",
  "#manicure",
  "#pedicure",
  "#gelmanicure",
  "#gelx",
  "#nailinspo",
  "#nailsoftheday",
  "#nailtrends",
  "#selfcare",
  "#freshset",
  "#chromenails",
  "#catnails",
  "#nailtech",
  "#nailstagram",
];

const FALLBACK_OFFERS: Partial<Record<string, string>> = {
  fill_slow_days: "ask about this week's weekday special",
  win_back: "a little welcome-back thank-you from us",
  holiday: "a festive set for the season",
  slow_day: "ask about this week's weekday special",
  rebook: "ask about a little thank-you when you rebook",
  new_service: "a new service we think you'll love",
  referral: "a thank-you perk for you and your friend",
  birthday: "a little birthday treat from us",
  cancellation_fill: "one open chair today — first to reply gets it",
  january_prebook: "first pick of January times for regulars",
  valentine_prebook: "first pick of Valentine's week times for regulars",
  price_increase: "a small menu update so we can keep the quality you love",
  first_visit_followup: "a thank-you for your first visit",
  tech_spotlight: "meet our new tech — regulars hear first, her book is open with two real chairs to claim, reply 1 or 2; a small welcome perk, never a discount that halves her worth",
  add_on_upsell: "new on our menu — regulars hear first, matched to the client it fits, with two real chairs to claim, reply 1 or 2; a small launch perk, never an intro discount that comes out of the owner's share",
  hours_update: "our hours are changing — what changed, when it starts, and two real times in the new hours, reply 1 or 2; appointments already booked stay exactly as they are",
  group_party: "bring your favorite people — group chairs are open",
  mothers_day_prebook: "first pick of Mother's Day week times for regulars",
  appointment_confirmation: "a friendly confirmation so your chair stays held for you",
  service_recovery: "our fix-it promise: tell us early and we make it right",
  tet_valentine: "first pick of Tet chairs, plus a Valentine refresh hold",
  tax_refund: "a treat-yourself upgrade for regulars — the full version, not the shortcut",
  prom_prebook: "prom bookings open — send a dress photo, we match your set, friends sit side by side",
  graduation_prebook: "graduation bookings open — school-color sets, family sits side by side",
  summer_pedicure: "sandal season is open — regulars get first pick of pedicure times",
  back_to_school: "back-to-school routine reset — weekday times for teachers and parents, September routine locked",
  halloween_prebook: "Halloween nails open — spooky-cute or fall neutral, regulars get first pick of party-weekend times",
  thanksgiving_prebook: "Thanksgiving nails open — cranberry or clean nude with gold, regulars get first pick before the holiday",
  christmas_prebook: "Christmas nails open — classic red or clean winter neutral, regulars get first pick of Christmas-week times",
  new_year_prebook: "New Year's nails open — sparkle or clean neutral, regulars get first pick of the last times of the year",
  spring_break_prebook: "spring break nails open — pastel or clean spring neutral, regulars get first pick before the trip",
  fourth_of_july_prebook: "Fourth of July nails open — red, white and blue or clean summer neutral, regulars get first pick before the holiday",
  labor_day_prebook: "Labor Day nails open — last bright summer set or first fall color, regulars get first pick before the long weekend",
  memorial_day_prebook: "Memorial Day weekend nails open — first bright summer set or clean neutral, regulars get first pick before the long weekend",
  fathers_day_prebook: "Father's Day dad-and-me chairs open — two chairs side by side or dad solo for his first pedicure, regulars get first pick",
  standing_appointment: "your standing chair — same day and time on your usual rhythm, reminder before each visit, move any visit with one reply",
  aftercare: "your aftercare in writing — oil every day, gloves for wet work, never peel, and a photo first if anything lifts",
  walkin_wait: "walk-ins welcome — honest wait quoted at the counter, one text the moment your chair opens",
  tech_callout: "a change today, handled with two real choices — another tech today or your tech's next opening, reply 1 or 2",
  late_arrival: "your chair is held just for you — running late? Text us and we will make a plan together",
  no_show: "we missed you today and hope you are okay — reply with a day and we will hold a new chair for you",
  running_behind: "running a little behind today — come a bit later and walk straight into the chair, no wait",
  double_booked: "we double-booked your chair and that is on us — keep today with another tech, or take first pick of a priority time, reply 1 or 2",
  weather_closure: "closed today for the weather, safety first — storm clients get first pick of makeup times, reply 1 or 2",
  fully_booked: "fully booked right now, and thank you for choosing us — here are our next two real openings, reply 1 or 2 and the chair is held for you",
  tech_vacation: "your tech will be away soon, and her regulars hear it first — reply 1 for a chair before she goes, or 2 for her first week back",
  tech_departure: "your tech has moved on, and we wish her well — meet the tech who will look after you, your notes are saved here, reply 1 or 2",
  salon_move: "we are moving to a new home — same team, same chair with your name on it, regulars get first pick of the first chairs, reply 1 or 2",
  salon_anniversary: "we are celebrating our anniversary — regulars hear first before we post it, a small thank-you perk in quiet weekday chairs, reply 1 or 2",
  retail_take_home: "the aftercare we use on you in the chair can go home with you — cuticle oil and take-home care at the desk, pick it up at your next visit",
  new_neighbor_welcome: "new to the neighborhood? Welcome — we would love to be your nail home, reply with a day and we will hold your first chair",
  just_engaged: "just engaged? Congratulations — your ring is about to be in a hundred close-up photos, reply with a day and we will hold your ring-photo chair",
  quinceanera: "planning a quinceañera? Bring a dress photo and we will match her set to it — damas and mom side by side, reply with a day and we will hold the row",
  baby_shower: "planning a baby shower? Mom-to-be and her favorite people side by side, soft set matched to the theme — reply with a day and we will hold the row",
  team_appreciation: "planning a team thank-you? One organizer, coworkers side by side on a calm weekday, short set menu — reply with a day and we will hold the row",
  competition_team: "comp season is here? The team and their moms side by side, short stage-ready sets in team colors, coach rules checked first — reply with a day and we will hold the row",
  job_interview: "interview coming up? A clean, polished set booked a day or two ahead, fresh but settled — reply with a day and we will hold your chair",
  healthcare_nails: "work in healthcare? A short, neat, policy-first manicure on a quiet weekday chair between shifts — reply with a day and we will hold your chair",
  mens_grooming: "first time? A clean, simple men's manicure — no polish needed, quiet weekday chair at lunch or after work — reply with a day and we will hold your chair",
  senior_weekday: "weekday mornings are calm and unhurried — a gentle manicure or pedicure at a comfortable pace, bring a friend and sit side by side — reply with a day and we will hold your chair",
  snowbird_season: "welcome back for the season — book your first chair this week, then the same weekday rhythm all season, visiting guests side by side — reply with a day and we will hold your chair",
  vacation_trip: "trip coming up? Book your manicure and pedicure 1–3 days before you leave, travel buddy side by side, welcome-home reset after — reply with a day and we will hold your chair",
  new_mom_reset: "we have missed you — whenever you are ready for one quiet hour, a gentle manicure, short and easy, your person side by side if you like — reply with a day and we will hold your chair",
  college_campus: "back to campus? A fresh set before classes, roommates side by side in one row, a weekday rhythm between classes all semester — reply with a day and we will hold your chair",
  game_day: "big game weekend? A party-ready set in team colors, friends side by side before the watch party, calm reset after — reply with a day and we will hold your chair",
  galentine_party: "Galentine's with your favorite people? A row of chairs side by side, one shared accent, March refresh after — reply with a day and we will hold the row",
  mardi_gras: "Carnival season is open? A purple, green and gold set before parade weekend, friends side by side, Valentine refresh after — reply with a day and we will hold your chair",
  default: "a little something special",
};

function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");
}

function topService(services: string): string {
  const first = services
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  if (!first) return "";
  return first
    .replace(/\s*[-–—|]\s*\$?\d.*$/, "")
    .replace(/\s*\$?\d+(\.\d+)?\s*$/, "")
    .replace(/^[-•*]\s*/, "")
    .trim();
}

function buildVars(
  profile: Profile,
  offerFallbackKey: string,
  offerOverride?: string,
): Record<string, string> {
  const salon = profile.salonName.trim() || "our nail studio";
  // Structured address wins; legacy derived city is the fallback.
  const structuredCity = [profile.cityName?.trim(), profile.stateCode?.trim()]
    .filter(Boolean)
    .join(", ");
  const cityRaw = structuredCity || profile.city.trim();
  const fallbackOffer =
    FALLBACK_OFFERS[offerFallbackKey] ?? FALLBACK_OFFERS.default;
  const rawOffer = offerOverride?.trim() || profile.offer.trim();
  // Template fallback must obey the same no-prepay law as AI output:
  // an owner-typed deposit/gift-card/package offer is replaced, never
  // printed verbatim just because generation fell back to templates.
  const unsafeOffer = /\b(?:deposit|prepay|pre-pay|pay\s+(?:now|in\s+advance|upfront|ahead)|no[- ]show\s+fee|gift\s*card|prepaid\s+(?:package|membership|plan))\b|(?:đặt\s+cọc|trả\s+trước|thẻ\s+quà|gói\s+trả\s+trước)/i.test(rawOffer);
  return {
    salon,
    city: cityRaw || "your neighborhood",
    service: topService(profile.services) || "fresh gel manicure",
    offer: (unsafeOffer ? "" : rawOffer) || fallbackOffer || "",
    link: profile.bookingLink.trim() || "the link in bio",
    specialties: profile.specialties.trim() || "custom nail art",
    cityTag: cityRaw
      ? `#${cityRaw.split(",")[0].replace(/[^a-z0-9]/gi, "").toLowerCase()}nails`
      : "",
  };
}

function hashtagsFor(
  platform: string,
  index: number,
  vars: Record<string, string>,
): string[] {
  if (platform === "Google Business Profile") return [];
  const pool = [...BASE_TAGS];
  if (vars.cityTag && vars.cityTag.length > 3) pool.push(vars.cityTag);
  const tags: string[] = [];
  for (let k = 0; k < 9; k += 1) {
    tags.push(pool[(index * 3 + k) % pool.length]);
  }
  return Array.from(new Set(tags));
}

function formatFor(platform: string, index: number): string {
  const list = FORMATS_BY_PLATFORM[platform] ?? ["Single image"];
  return list[index % list.length];
}

interface PostTemplate {
  goals: GoalValue[];
  hook: string;
  caption: string;
  visual: string;
  cta: string;
}

const POST_TEMPLATES: PostTemplate[] = [
  // ---- more_bookings ----
  {
    goals: ["more_bookings"],
    hook: "Your sign to book that fresh set 💅",
    caption:
      "{salon} has openings this week — and your next {service} is waiting. Whether you want clean classics or a full design moment, we've got you. Tap {link} to grab your spot before the weekend fills up.",
    visual:
      "10-second Reel: slow pan across 4 fresh sets, trending audio, text overlay 'openings this week'.",
    cta: "Book your appointment",
  },
  {
    goals: ["more_bookings"],
    hook: "Before vs. after: the reset your hands deserve",
    caption:
      "A little self-care goes a long way. Swipe through this week's transformations at {salon} — from grown-out gels to glossy, healthy sets. Ready for your turn? Book at {link}.",
    visual:
      "Carousel of 5 before/after pairs, hands only, natural window light.",
    cta: "Book your glow-up",
  },
  {
    goals: ["more_bookings"],
    hook: "Not sure what to ask for? Start here.",
    caption:
      "Bring us a vibe, a color, or a screenshot — we'll handle the rest. Our nail techs at {salon} in {city} love a good 'make it cute' challenge. Save this post for your next appointment and book at {link}.",
    visual:
      "Carousel: 6 design ideas labeled by name (cat-eye, chrome French, milky white, etc.).",
    cta: "Save & book",
  },
  {
    goals: ["more_bookings"],
    hook: "Weekend nails > everything else",
    caption:
      "Friday, Saturday, Sunday — whatever day you're planning, don't wait until the last minute. {salon} books up fast. Reserve your {service} now at {link}.",
    visual:
      "Single photo: hand holding an iced coffee with a fresh set in natural light.",
    cta: "Reserve your spot",
  },
  {
    goals: ["more_bookings"],
    hook: "The 3-week refresh is a real thing",
    caption:
      "Watching your cuticles grow out? Same. Keep your set looking brand new with a quick fill at {salon}. Message us or book at {link}.",
    visual:
      "Side-by-side: week 1 vs. week 3 nails, text overlay 'time for a fill?'.",
    cta: "Book a fill",
  },
  {
    goals: ["more_bookings"],
    hook: "Your first visit to {salon}, explained",
    caption:
      "Step 1: pick your design. Step 2: get comfy. Step 3: leave obsessed. New clients — mention this post when you book. See you at {link}.",
    visual:
      "Reel: 10-second tour from the front door to a finished set.",
    cta: "Book your first visit",
  },
  {
    goals: ["more_bookings"],
    hook: "POV: you finally found your nail salon",
    caption:
      "Clean tools, cozy chairs, and techs who actually listen. That's {salon} in {city}. Come see what the hype is about — book at {link}.",
    visual:
      "Reel: cozy salon b-roll plus a smiling client showing her nails (with permission).",
    cta: "Come see us",
  },
  {
    goals: ["more_bookings"],
    hook: "Gel or dip — which one are you?",
    caption:
      "Gel for that glassy shine. Dip for extra durability. Not sure? Ask us at your next visit and we'll match you with the right one. Book at {link}.",
    visual: "Carousel comparing a gel set and a dip set side by side.",
    cta: "Book your set",
  },

  // ---- fill_slow_days ----
  {
    goals: ["fill_slow_days"],
    hook: "Tuesday just got a lot cuter ✨",
    caption:
      "Slow-day perk at {salon}: {offer}. The chairs are cozy, the playlist is on, and your schedule is wide open. Claim it at {link}.",
    visual:
      "Story/Reel: empty-chair shot with text 'Walk-ins welcome today'.",
    cta: "Claim Tuesday",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Midweek = the best time to get your nails done",
    caption:
      "No wait, no rush. Book a {service} on a Tuesday or Wednesday at {salon} and glide through your week with fresh nails. Book at {link}.",
    visual:
      "Single graphic: calendar highlighting Tue/Wed with open time slots.",
    cta: "Book midweek",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Lunch break? We've got time for a mini reset.",
    caption:
      "Need a quick refresh before your afternoon meeting? Pop in on a slower weekday — we'll have you in and out. Message us or book at {link}.",
    visual: "Reel: 15-second 'lunch break manicure' time-lapse.",
    cta: "Message us",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Walk-ins welcome on Wednesdays",
    caption:
      "Forgot to book? No problem. {salon} has open chairs on Wednesdays — come through for a {service} or a quick shape and polish. See you soon — details at {link}.",
    visual:
      "Story with location tag and text overlay showing Wednesday walk-in hours.",
    cta: "Drop by Wednesday",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Slow day special at {salon}",
    caption:
      "Because Tuesdays deserve a little treat too: {offer}. Tag your nail bestie who needs a midweek reset. Book at {link}.",
    visual:
      "Carousel: 3 sets from a previous weekday plus one text slide with the offer.",
    cta: "Tag a friend",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Treat your Wednesday self",
    caption:
      "Halfway through the week = permission to pamper yourself. Book a weekday appointment at {salon} and make the rest of the week feel easier. Book at {link}.",
    visual: "Photo: fresh manicure holding a coffee, warm filter.",
    cta: "Book Wednesday",
  },
  {
    goals: ["fill_slow_days"],
    hook: "Open chairs don't stay open long",
    caption:
      "This week's open spots at {salon}: Tuesday and Wednesday afternoon. Beat the weekend rush and grab one now at {link}.",
    visual:
      "Story: screenshot-style graphic listing this week's open days and times.",
    cta: "Grab a spot",
  },

  // ---- grow_instagram ----
  {
    goals: ["grow_instagram"],
    hook: "Save this for your next nail appointment",
    caption:
      "6 design ideas we're obsessed with at {salon} right now — from milky chrome to cherry red French. Which one is going on your Pinterest board? Drop a number below and book at {link}.",
    visual: "Carousel: 6 designs with big numbers on each slide.",
    cta: "Comment your favorite",
  },
  {
    goals: ["grow_instagram"],
    hook: "Trend check: is this the color of the season?",
    caption:
      "Everyone at {salon} is asking for this shade. Wear it alone for a clean look or pair it with chrome for a little extra. Book at {link}.",
    visual: "Reel: color swatches followed by a glossy set reveal.",
    cta: "Book this trend",
  },
  {
    goals: ["grow_instagram"],
    hook: "Things we wish clients knew before their appointment",
    caption:
      "1) Save the design inspo. 2) Come with clean hands. 3) Tell us if you're sensitive to strong scents. 4) Have fun. Book at {link}.",
    visual: "Reel: nail tech talking to camera with text overlays.",
    cta: "Save these tips",
  },
  {
    goals: ["grow_instagram"],
    hook: "This or that: nail edition",
    caption:
      "Chrome or matte? Almond or square? Choose your combo in the comments and let's see which wins. Book your winner at {link}.",
    visual: "Carousel of 'this or that' pairs.",
    cta: "Vote in the comments",
  },
  {
    goals: ["grow_instagram"],
    hook: "Meet the hands behind {salon}",
    caption:
      "Every set you see here is done with love, patience, and a little perfectionism. Follow along for weekly nail inspo and book at {link}.",
    visual: "Reel: team intro, about 2 seconds per tech.",
    cta: "Follow & book",
  },
  {
    goals: ["grow_instagram"],
    hook: "A day at {salon} 😌",
    caption:
      "From the first coffee to the last top coat — this is what a day here looks like. Come see us in {city}. Book at {link}.",
    visual: "Reel: behind-the-scenes montage of a full salon day.",
    cta: "Book a visit",
  },
  {
    goals: ["grow_instagram"],
    hook: "Rate this set from 1–10",
    caption:
      "Our client trusted us with 'something fun and a little sparkly' — here's what we came up with. Think you can top it? Book at {link}.",
    visual: "Single close-up photo of the sparkly design in good lighting.",
    cta: "Rate in the comments",
  },

  // ---- win_back ----
  {
    goals: ["win_back"],
    hook: "We miss you at {salon}! 💌",
    caption:
      "It's been a minute since we've seen you. Our chairs are ready whenever you are — come back for a {service} and let's catch up. Book at {link}.",
    visual:
      "Story/Post: cream background with text 'We saved your seat'.",
    cta: "Book a comeback",
  },
  {
    goals: ["win_back"],
    hook: "Your nails called — they're ready for a refresh",
    caption:
      "Life gets busy, we get it. If your last set is grown out and your cuticles are begging for help, we've got you. Book your reset at {salon} via {link}.",
    visual: "Photo: 'grown-out to glow' before/after.",
    cta: "Book your reset",
  },
  {
    goals: ["win_back"],
    hook: "A little welcome-back surprise",
    caption:
      "We love seeing familiar faces at {salon}. Come back this month and mention this post for {offer}. Book at {link}.",
    visual: "Reel: nail reveal with text overlay 'welcome back offer'.",
    cta: "Claim your welcome back",
  },
  {
    goals: ["win_back"],
    hook: "New designs, same cozy chair",
    caption:
      "Since your last visit we've been practicing new designs — chrome, sweetheart French, and the cleanest cat-eye. Come see what's new at {salon}. Book at {link}.",
    visual: "Carousel: 4 new designs on clients (with permission).",
    cta: "See what's new",
  },
  {
    goals: ["win_back"],
    hook: "It's been too long, friend",
    caption:
      "Consider this your gentle sign to book that appointment. {salon} is ready for you — same chair, fresh nails. Book at {link}.",
    visual:
      "Single photo: empty chair with fresh flowers, text 'your seat is saved'.",
    cta: "Book now",
  },
  {
    goals: ["win_back"],
    hook: "Come back and bring your bestie",
    caption:
      "Book a visit at {salon} this week and bring a friend who's never been — {offer}. Twice the self-care, twice the fun. Book at {link}.",
    visual: "Photo: two friends showing matching sets.",
    cta: "Book for two",
  },

  // ---- holiday ----
  {
    goals: ["holiday"],
    hook: "Holiday nails: booked, done, glowing ✨",
    caption:
      "The calendar fills up fast this time of year. Get your holiday set at {salon} before the rush — think velvet reds, gold accents, and a little sparkle. Book at {link}.",
    visual: "Reel: holiday nail reveal with festive audio.",
    cta: "Book your holiday set",
  },
  {
    goals: ["holiday"],
    hook: "Your holiday party outfit starts at your fingertips",
    caption:
      "The outfit is picked, the plans are made. Now for the nails. {salon} has holiday-ready designs for every vibe. Book at {link}.",
    visual:
      "Carousel: 5 holiday nail designs (classic, sparkly, short, long).",
    cta: "Book holiday nails",
  },
  {
    goals: ["holiday"],
    hook: "Last-minute gift idea: self-care",
    caption:
      "Pretty nails? Double check. Treat yourself (or someone you love) at {salon} and book at {link}.",
    visual:
      "Single photo: a fresh set next to a simple thank-you card.",
    cta: "Book or gift",
  },
  {
    goals: ["holiday"],
    hook: "Holiday hours are filling up",
    caption:
      "A friendly reminder to book your holiday appointment at {salon} early. Snag a spot before your week gets busy at {link}.",
    visual: "Story: list of available holiday appointment slots.",
    cta: "Book early",
  },
  {
    goals: ["holiday"],
    hook: "Velvet nails for the season",
    caption:
      "Deep reds, warm browns, and a touch of gold — this season's shades look even better in person. Try one at {salon} and book at {link}.",
    visual: "Reel: colors swatched on nails in daylight.",
    cta: "Book seasonal color",
  },
  {
    goals: ["holiday"],
    hook: "Take a little break from the holiday rush",
    caption:
      "Between the shopping and the wrapping, don't forget to relax. Book a {service} at {salon} and let us take care of the rest. Book at {link}.",
    visual: "Photo: warm, cozy salon setup with soft lights.",
    cta: "Book your break",
  },
];

export function buildTemplateCalendar(
  profile: Profile,
  input: CalendarInput,
): GeneratedPost[] {
  const vars = buildVars(profile, input.goal);
  const pool = POST_TEMPLATES.filter((t) => t.goals.includes(input.goal));
  const list = pool.length ? pool : POST_TEMPLATES;
  const platforms: Platform[] = input.platforms.length
    ? input.platforms
    : ["Instagram"];
  const posts: GeneratedPost[] = [];

  for (let i = 0; i < input.days; i += 1) {
    const tpl = list[i % list.length];
    const platform = platforms[i % platforms.length];
    posts.push({
      day: dayLabelFor(i, input.startDate),
      platform,
      format: formatFor(platform, i),
      hook: fill(tpl.hook, vars),
      caption: fill(tpl.caption, vars),
      hashtags: hashtagsFor(platform, i, vars),
      visualIdea: tpl.visual,
      cta: tpl.cta,
      bestTime: BEST_TIME[platform] ?? "7:00 PM",
    });
  }
  return posts;
}

interface CampaignTemplate {
  title: string;
  subject: string;
  smsHeadline: string;
  sms: string;
  email: string;
  dmHeadline: string;
  dm: string;
  cta: string;
  tips: string[];
}

const CAMPAIGN_TEMPLATES: Record<CampaignTypeValue, CampaignTemplate> = {
  slow_day: {
    title: "Slow-day filler",
    subject: "A little midweek treat from {salon} 💅",
    smsHeadline: "Midweek openings",
    sms: "{salon}: we have open chairs this Tuesday & Wednesday — {offer}. Book: {link}",
    email:
      "Hi there,\n\nTuesdays have a bad reputation — we think they deserve better.\n\nThis week, {salon} has open chairs on Tuesday and Wednesday, and we're making it worth your while: {offer}.\n\nBring a friend, bring a book, or just bring yourself. We'll take care of the rest.\n\nBook your midweek appointment here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Midweek openings 💅",
    dm: "Hey! We have a few open spots this Tuesday & Wednesday at {salon} — {offer}. Want me to send over the times?",
    cta: "Book a midweek appointment",
    tips: [
      "Send it Monday morning so clients can plan their week around it.",
      "Only text clients who opted in, and keep the opt-out line on every SMS.",
      "Offer a real, limited perk (for example a weekday add-on) instead of a vague discount.",
    ],
  },
  win_back: {
    title: "Win-back",
    subject: "We saved your seat, {city} 💌",
    smsHeadline: "We miss you!",
    sms: "We miss you at {salon}! Come back for a {service} — {offer}. Book: {link}",
    email:
      "Hi there,\n\nIt's been a little while since your last visit to {salon}, and your chair has been looking a bit lonely.\n\nA lot has happened since then: new designs, fresh color options, and the same team you know. We'd love to welcome you back with {offer}.\n\nReady when you are — book here: {link}\n\nWarmly,\n{salon}",
    dmHeadline: "We miss you at {salon} 💌",
    dm: "Hi! It's been a minute since your last visit to {salon} — we'd love to have you back. {offer}. Want to grab a spot this week?",
    cta: "Book a comeback appointment",
    tips: [
      "Target clients who haven't visited in 6–10 weeks.",
      "A warm, personal tone works better than a hard discount.",
      "Cap the offer to a set window so it feels like a real invitation.",
    ],
  },
  rebook: {
    title: "Rebook reminder",
    subject: "Your next fresh set is waiting 💅",
    smsHeadline: "Time for a fresh set?",
    sms: "{salon}: your nails are probably ready for a refresh — your chair is waiting whenever you are. {offer}. Book: {link}",
    email:
      "Hi there,\n\nHope your week is going well! Your nails might be ready for a little refresh — and we'd love to have you back in the chair at {salon}.\n\nWhenever it suits your schedule, {offer}. We have plenty of times coming up.\n\nBook your next appointment here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Fresh set reminder 💅",
    dm: "Hi! Your nails might be ready for a little refresh — {offer}. Want me to send over a few times at {salon} this week?",
    cta: "Rebook your appointment",
    tips: [
      "Send to regulars whose last set is growing out — no need to guess exact weeks.",
      "Keep it light and low-pressure; a friendly reminder works better than guilt.",
      "Only mention a perk if it is real and you are ready to honor it.",
    ],
  },
  review_request: {
    title: "Review request",
    subject: "How did we do, {city}? ⭐",
    smsHeadline: "Quick favor?",
    sms: "Thanks for visiting {salon}! If you loved your nails, would you leave us a quick Google review? It means a lot: {link}",
    email:
      "Hi there,\n\nThank you for choosing {salon} — we loved having you in the chair.\n\nIf you're happy with your nails, would you take 30 seconds to leave us a Google review? It helps other people in {city} find us.\n\nLeave a review here: {link}\n\nThank you,\n{salon}",
    dmHeadline: "Quick favor ⭐",
    dm: "Hi! Thanks so much for visiting {salon}. If you're loving your nails, would you mind leaving us a quick Google review? It really helps us out!",
    cta: "Leave a Google review",
    tips: [
      "Send it within 24 hours of the appointment while the visit is fresh.",
      "Paste your actual Google review link in place of the booking link.",
      "Never offer a discount in exchange for a review — it violates Google's policy.",
    ],
  },
  holiday: {
    title: "Holiday promo",
    subject: "Holiday nails are booking fast ✨",
    smsHeadline: "Holiday bookings open",
    sms: "{salon}: holiday appointment slots are open! {offer}. Book early: {link}",
    email:
      "Hi there,\n\nThe busiest nail season of the year is here — and {salon} is ready for it.\n\nThink velvet reds, gold accents, and a little sparkle for every party on your calendar. Holiday slots fill up fast, so we recommend booking early: {offer}.\n\nReserve your holiday appointment here: {link}\n\nHappy holidays,\n{salon}",
    dmHeadline: "Holiday nails ✨",
    dm: "Hi! Holiday appointment slots at {salon} are open — {offer}. Want me to send you the available times before they fill up?",
    cta: "Book your holiday appointment",
    tips: [
      "Send it 3–4 weeks before the holiday you're promoting.",
      "Add your holiday hours and last booking date so clients plan ahead.",
      "Post the same message as a Story with a countdown sticker.",
    ],
  },
  new_service: {
    title: "New service announcement",
    subject: "New at {salon}: {service} ✨",
    smsHeadline: "Something new at {salon}",
    sms: "{salon}: we just added {service} to the menu! {offer}. Book: {link}",
    email:
      "Hi there,\n\nWe're excited to share something new at {salon}: {service}.\n\nOur team has been practicing it, testing it, and falling in love with the results — and we think you will too. Ask us about it at your next visit and we'll match it to your nails and your style.\n\nAs one of the first to try it, {offer}.\n\nBook your appointment here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Something new at {salon}",
    dm: "Hi! We just added {service} to our menu at {salon} — {offer}. Want to be one of the first to try it?",
    cta: "Try the new service",
    tips: [
      "Add one sentence with what makes your new service special before sending — specific beats generic.",
      "Pair the announcement with a photo or Reel of the finished result.",
      "Feature a client reaction or before/after to make it tangible.",
    ],
  },
  referral: {
    title: "Refer-a-friend",
    subject: "Share the good nails 💅",
    smsHeadline: "Share the good nails",
    sms: "{salon}: love your nails? Share us with a friend! {offer}. Book: {link}",
    email:
      "Hi there,\n\nA fresh set is even better when you get to share it.\n\nKnow a friend, coworker, or sister who's been looking for a nail home? Send them our way — {offer}.\n\nJust have them mention your name when they book at {link}\n\nThank you for spreading the word,\n{salon}",
    dmHeadline: "Share the good nails 💅",
    dm: "Hi! Love having you at {salon}. Know a friend who needs a nail day? Send them our way — {offer}.",
    cta: "Refer a friend",
    tips: [
      "Replace the placeholder offer with your real referral perk.",
      "Ask happy clients right after they compliment their set.",
      "Track referrals with a simple 'How did you hear about us?' field at booking.",
    ],
  },
  cancellation_fill: {
    title: "Cancelled-slot filler",
    subject: "A chair just opened up at {salon} 💅",
    smsHeadline: "Opening today",
    sms: "{salon}: a spot just opened up — {offer}. Want it? Reply or book: {link}",
    email:
      "Hi there,\n\nGood news for someone quick: an appointment at {salon} just opened up — {offer}.\n\nIt's first come, first served, and once it's taken it's gone. If you've been meaning to book, this is your sign.\n\nGrab it here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "A spot just opened 💅",
    dm: "Hi! A spot just opened up at {salon} — {offer}. Want me to hold it for you?",
    cta: "Claim the open spot",
    tips: [
      "Put the exact day, time and service in the offer field (for example: 'today 2:30 PM, gel fill') — specific slots get claimed, vague ones don't.",
      "Send to a short list first (regulars and waitlisted clients), not your whole list, so you don't get more replies than chairs.",
      "Once the slot is taken, reply to everyone else with the next opening instead of leaving them hanging.",
    ],
  },
  birthday: {
    title: "Birthday treat",
    subject: "Happy birthday from {salon} 🎂",
    smsHeadline: "Happy birthday!",
    sms: "{salon}: happy birthday! {offer} this month — come celebrate with fresh nails. Book: {link}",
    email:
      "Hi there,\n\nHappy birthday from all of us at {salon}! 🎂\n\nTo celebrate, {offer} during your birthday month. Pick your favorite set and let us pamper you.\n\nBook here: {link}\n\nWith love,\n{salon}",
    dmHeadline: "Happy birthday! 🎂",
    dm: "Happy birthday! Everyone at {salon} hopes your day is as pretty as your nails. {offer} this month — want us to save you a chair?",
    cta: "Book my birthday set",
    tips: [
      "Send at the start of the client's birthday month, not on the day itself.",
      "Keep the treat small and specific so it feels personal, not like a sale.",
      "Birthday clients often bring a friend — mention plus-ones are welcome.",
    ],
  },
  january_prebook: {
    title: "January pre-book",
    subject: "Your January refresh at {salon} 💅",
    smsHeadline: "First pick of January",
    sms: "{salon}: January refresh times are open and regulars get first pick — {offer}. Want me to hold one? Book: {link}",
    email:
      "Hi there,\n\nThank you for making December at {salon} so special.\n\nYour nails will be ready for a refresh in January, and our quiet weekday chairs are the calmest of the year — no holiday crowds, just your time. Regulars get first pick: {offer}.\n\nWant me to hold a January time for you? Book here: {link}\n\nWith love,\n{salon}",
    dmHeadline: "First pick of January 💅",
    dm: "Hi! Loved seeing you at {salon} this month. Your next refresh lands in January — want first pick of times before I post them? {offer}.",
    cta: "Hold my January time",
    tips: [
      "January is filled in December: ask every holiday client before they leave the chair, with two specific January times to choose from.",
      "Put the two real times in the offer field (for example: 'Thu Jan 8, 10am or Fri Jan 9, 2pm') — a choice of two gets replies, an open question gets ignored.",
      "Skip the blanket January discount: regulars who already love you need a personal nudge, not a coupon. Text lapsed regulars in week 3–4 too.",
    ],
  },
  valentine_prebook: {
    title: "Valentine's pre-book",
    subject: "First pick of Valentine's week at {salon} 💅",
    smsHeadline: "First pick of Valentine's week",
    sms: "{salon}: Valentine's week times are open and regulars get first pick — {offer}. Want me to hold one before Feb 14 fills up? Book: {link}",
    email:
      "Hi there,\n\nFebruary is quiet — except the week of Valentine's Day, and that week always fills first.\n\nRegulars get first pick at {salon}: {offer}. Bring a friend and make it a Galentine's date, or treat yourself to a set that is just for you.\n\nWant me to hold your time? Book here: {link}\n\nWith love,\n{salon}",
    dmHeadline: "First pick of Valentine's week 💅",
    dm: "Hi! Valentine's week at {salon} fills first every year, so I'm offering regulars first pick before I post times: {offer}. Want me to hold one?",
    cta: "Hold my Valentine's time",
    tips: [
      "Start in late January: offer regulars first pick of Valentine's week with two specific times, before the Feb 14 deadline does the selling for you.",
      "Put the two real times in the offer field (for example: 'Tue Feb 10, 10am or Wed Feb 11, 2pm') and mention two chairs side by side for Galentine's friend bookings.",
      "Book the March refresh before they leave: a Valentine's set needs a fill in 2–3 weeks, filling the next slow stretch without a blanket discount.",
    ],
  },
  price_increase: {
    title: "Price update announcement",
    subject: "A small menu update at {salon}",
    smsHeadline: "A small menu update",
    sms: "{salon}: a quick heads-up — {offer}. Thank you for supporting our team. Book: {link}",
    email:
      "Hi there,\n\nThank you for trusting {salon} with your nails — it means everything to our team.\n\nWe wanted you to hear it from us first: {offer}. This helps us keep the quality, products, and time per appointment that you deserve.\n\nIf you already have an appointment booked, just ask us and we'll confirm your price before your visit. Questions? Just reply — we're happy to help.\n\nWith gratitude,\n{salon}",
    dmHeadline: "A small menu update",
    dm: "Hi! Quick heads-up from {salon}: {offer}. Already booked? Ask us and we'll confirm your price before your visit. Thank you for supporting us!",
    cta: "Book at the current menu",
    tips: [
      "Put the exact change and start date in the offer field (for example: 'gel fills move to $55 starting Feb 1') — vague price news worries clients more than clear news. Announce 3–4 weeks ahead, honor the old price for appointments already booked, lead with gratitude and quality, never over-apologize.",
      "When a client asks for money off or says it is cheaper elsewhere, keep the reply short and ready before she asks: same price for everyone, what is included, then a trade instead of a cut — a simpler set, first pick of busy-week chairs for regulars, or a low-cost perk — ending with two real openings, reply 1 or 2. Put the included items and the two times in the offer field.",
      "Never haggle over percentages: it teaches her to haggle every visit, and one client's special price rarely stays with one client. Techs are paid on the original service total, so every discount dollar comes out of the owner's share — a kind no that keeps the client is pure margin. Train every tech on the same calm sentence.",
    ],
  },
  first_visit_followup: {
    title: "First-visit follow-up",
    subject: "Thanks for your first visit to {salon} 💅",
    smsHeadline: "Thanks for coming in!",
    sms: "{salon}: thanks for your first visit! Hope you're loving your nails — {offer}. Ready for your next set? Book: {link}",
    email:
      "Hi there,\n\nThank you for choosing {salon} for your first visit — we loved having you.\n\nA little care tip: cuticle oil daily keeps your set glossy longer. And when you're ready for a refresh, {offer}.\n\nBook your next appointment here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Thanks for coming in! 💅",
    dm: "Hi! Thanks for your first visit to {salon} — hope you're loving your nails. {offer}. Want me to save you a chair for your next set?",
    cta: "Book my next set",
    tips: [
      "Send within 48 hours of the first visit, while the experience is fresh — the second visit is where a guest becomes a regular.",
      "Ask one easy question (how the shape/length feels) instead of only selling; replies tell you what to fix before they quietly leave.",
      "Offer two specific times for the refresh in the offer field so rebooking takes one reply, not a search.",
    ],
  },
  tech_spotlight: {
    title: "New tech spotlight",
    subject: "Meet the newest hands at {salon} 💅",
    smsHeadline: "Meet our new tech",
    sms: "{salon}: {offer}. Regulars hear first — reply 1 or 2 for a chair, or book: {link}",
    email:
      "Hi there,\n\nWe have a new face at {salon}, and we can't wait for you to meet them.\n\n{offer}. Their book is open now, including some of our most-requested times.\n\nBook a chair here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Meet our new tech 💅",
    dm: "Hi! {offer} at {salon} — their book just opened. Want me to send their available times?",
    cta: "Book with our new tech",
    tips: [
      "Announce her only once she is actually bookable — name, what she does best, when her book opens, one booking step. Never announce someone clients cannot find on the booking page. Put it all in the offer field (for example: 'meet Mia — chrome and hand-painted art, book opens Monday, Thu 2pm or Sat 11am').",
      "Regulars hear first, not the whole list: waitlist and earlier-slot askers, then clients of your fully-booked tech. A new tech's first two weeks decide her book — give her overflow and walk-ins first, post her best set daily, one reminder a week later only if gaps remain.",
      "A low-cost perk (accent nail, paraffin dip) beats a discount, which trains clients to value her at half price and comes straight out of the owner's share. Pair the post with a photo of her work (with permission) — faces plus finished nails fill chairs faster than text alone.",
    ],
  },
  add_on_upsell: {
    title: "Add-on upsell",
    subject: "Make your next set at {salon} even better 💅",
    smsHeadline: "A little extra for your set",
    sms: "{salon}: {offer}. Regulars hear first — reply 1 or 2 for a chair, or book: {link}",
    email:
      "Hi there,\n\nYour regular set at {salon} already looks great — this makes it last longer and feel even better.\n\n{offer}. No extra trip needed: we add it during your normal appointment, and you simply pay at the salon as usual.\n\nWant it on your next visit? Book here: {link}\n\nSee you in the chair,\n{salon}",
    dmHeadline: "A little extra for your set 💅",
    dm: "Hi! {offer} at {salon} — we can add it during your next appointment, no extra trip. Want me to note it on your booking?",
    cta: "Add it to my appointment",
    tips: [
      "Launching a new service? Update the menu and price list first, then tell regulars directly before the public post — one Instagram announcement reaches a fraction of followers. Put it all in the offer field (for example: 'new: builder gel for nails that keep breaking, booking opens Monday, Thu 2pm or Sat 11am'). Name the exact add-on and price the same way for a chairside extra ('add a paraffin treatment for $12').",
      "Regulars first, matched to the client it fits: the breakage-prone client hears about builder gel, the length-lover hears about Gel-X. Build two to four weeks of anticipation, send one direct text or email to the client list, and one gentle reminder only if chairs remain.",
      "A low-cost launch perk (accent nail, paraffin dip) beats an intro discount: techs are paid on the original service total, so every discount dollar comes out of the owner's share. At the chair, one calm question mid-service, two priced options with minutes said out loud, and an easy no.",
    ],
  },
  hours_update: {
    title: "Hours update",
    subject: "Our hours at {salon} — a quick update",
    smsHeadline: "A quick hours update",
    sms: "{salon}: {offer}. Need a different time? Reply and we'll help you move. Book: {link}",
    email:
      "Hi there,\n\nA quick, important update from {salon}: {offer}.\n\nIf this changes a time you were counting on, reply to this email or message us — we will happily find you another chair. Appointments already booked stay exactly as they are unless we contact you directly.\n\nBook or check times here: {link}\n\nThank you for understanding,\n{salon}",
    dmHeadline: "A quick hours update",
    dm: "Hi! Quick update from {salon}: {offer}. Need to move a time? Message us and we'll sort it out together.",
    cta: "See open times",
    tips: [
      "Three touches keep the book: announce one to two weeks before, remind the day before, post again on the first day of the new hours. State the start date and exactly what changed — regulars know the old hours and guess at anything missing. Only to clients who agreed to salon messages.",
      "Put what changed, when it starts and two real times in the offer field in your own words (for example: 'now open Sundays, starting next week — reply 1 for Sun 11am or 2 for Sun 2pm; already-booked appointments stay exactly as they are'). Only state a day, hour or date that is really true.",
      "More hours are new inventory: they sit empty until regulars hear, so end every notice with a chair to book. Fewer hours delete a regular's usual slot: message those regulars first with the two closest chairs before she quietly books a salon whose hours still fit.",
      "Update Google Business Profile and Facebook hours the day the change starts — a post does not change what Google shows. Then social, then a sign on the door.",
      "No blanket discount for a schedule change, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  group_party: {
    title: "Group & party bookings",
    subject: "Bring your favorite people to {salon} 💅",
    smsHeadline: "Group chairs are open",
    sms: "{salon}: {offer}. Grab chairs side by side for your group — reply with your date. Book: {link}",
    email:
      "Hi there,\n\nSome nail days are better together. At {salon}: {offer}.\n\nBirthdays, bridal parties, mother-daughter dates, or just a Saturday with your favorite people — tell us your date and group size, and we will line up chairs side by side. Everyone pays at the salon on the day, as usual.\n\nStart your group booking here: {link}\n\nSee you all soon,\n{salon}",
    dmHeadline: "Group chairs are open 💅",
    dm: "Hi! {offer} at {salon}. Planning a birthday or a girls' day? Tell me your date and how many chairs — I'll line them up side by side.",
    cta: "Book our group chairs",
    tips: [
      "Put the group size and best days in the offer field (for example: 'groups of 4–8, Tue–Thu afternoons') so quiet weekday chairs fill with one booking.",
      "One group booking can fill a slow afternoon: pitch it to every regular planning a birthday, shower or wedding in the next two months.",
      "Confirm the day before with one friendly text to the organizer — a headcount check keeps chairs full without taking any money up front.",
    ],
  },
  mothers_day_prebook: {
    title: "Mother's Day pre-book",
    subject: "Mother's Day week at {salon} fills first 💐",
    smsHeadline: "First pick of Mother's Day week",
    sms: "{salon}: Mother's Day week fills first — {offer}. Want me to hold your time? Book: {link}",
    email:
      "Hi there,\n\nMother's Day week is one of our busiest of the year at {salon}, and the good times go to regulars first.\n\n{offer}. Book a chair for yourself, or bring your mom and take two chairs side by side — a set together beats flowers that wilt.\n\nWant me to hold your time? Book here: {link}\n\nWith love,\n{salon}",
    dmHeadline: "First pick of Mother's Day week 💐",
    dm: "Hi! Mother's Day week at {salon} fills first every year, so regulars get first pick: {offer}. Want me to hold a chair — or two, for you and your mom?",
    cta: "Hold my Mother's Day time",
    tips: [
      "Start two to three weeks ahead: offer regulars first pick with two specific times before the Mother's Day deadline does the selling.",
      "Mother-daughter pairs are the money: two chairs side by side, one booking, and a photo both of them post for you.",
      "Book the late-May refresh before they leave — a Mother's Day set needs a fill in 2–3 weeks, right into prom and graduation season.",
    ],
  },
  appointment_confirmation: {
    title: "Appointment confirmation",
    subject: "See you soon at {salon} — please confirm 💅",
    smsHeadline: "Confirm your chair",
    sms: "{salon}: {offer}. Reply YES to confirm, or reply here to move your time — easy either way. Book: {link}",
    email:
      "Hi there,\n\nWe're looking forward to seeing you at {salon} — {offer}.\n\nStill good for you? Reply YES and we'll have everything ready. If life changed, just reply and we'll find you another chair — no hard feelings, and no money asked up front, ever.\n\nCheck or move your time here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Confirm your chair 💅",
    dm: "Hi! You're on our book at {salon} — {offer}. Still good for you? Reply YES to confirm, or tell me a better time and I'll move you.",
    cta: "Confirm my appointment",
    tips: [
      "Put the real day, time and service in the offer field (for example: 'your gel fill tomorrow Tue at 10am') — a specific text gets a YES, a vague one gets ignored.",
      "Confirm the day before, while a moved chair can still be refilled from your waitlist; nudge gently the morning of.",
      "Make rescheduling one reply, never a phone call and an apology — clients skip silently when moving feels hard. No deposit, no no-show fee: the warm text protects the chair and the relationship.",
      "If she still misses, text the same day with warmth, not guilt — a client won back is worth far more than a fee.",
    ],
  },
  service_recovery: {
    title: "Fix-it & service recovery",
    subject: "Tell us early and we make it right at {salon}",
    smsHeadline: "Our fix-it promise",
    sms: "{salon}: {offer}. Chip or lift soon after your visit? Send us a photo and we will make it right. Book: {link}",
    email:
      "Hi there,\n\nA quick promise from {salon}: {offer}.\n\nIf a nail chips, lifts or just doesn't feel right soon after your visit, please tell us first — send a photo and we will look together and fix what is ours to fix, in your original color. Breakage later on is no drama either: we will confirm the repair price before we start, so there are never surprises.\n\nMessage us or book here: {link}\n\nThank you for trusting us with your nails,\n{salon}",
    dmHeadline: "Our fix-it promise",
    dm: "Hi! Quick promise from {salon}: {offer}. If anything chips or lifts soon after your visit, send me a photo and we'll make it right — I'd always rather hear it from you first.",
    cta: "Message us about a fix",
    tips: [
      "Put your real window and repair price in the offer field (for example: 'free fix within 7 days, repairs $10 per nail after that') — a posted number turns a complaint into a quick fix instead of an argument.",
      "Reply the same day, thank her for telling you, and ask for a photo before deciding; offer the fix before any refund talk, and never blame her hands.",
      "Never make a fix depend on a review — no asking her to change or remove one. A saved client who feels heard is worth more than any rating trick.",
      "Pain, redness, swelling or itching is not a marketing moment: remove the product and send her to a doctor.",
    ],
  },
  tet_valentine: {
    title: "Tet → Valentine double peak",
    subject: "Two celebrations, one plan at {salon} 💅",
    smsHeadline: "Tet set + Valentine refresh",
    sms: "{salon}: Tet and Valentine's land about a week apart — {offer}. Book both visits in one reply: lucky red-and-gold first, then a short Valentine refresh. Book: {link}",
    email:
      "Hi there,\n\nFebruary brings two celebrations about a week apart: Tet, then Valentine's Day. Here is the smart plan at {salon}: {offer}.\n\nBook your Tet set a few days before the holiday — red and gold for luck and prosperity, or your own lucky color — and hold a short Valentine color-change refresh at the same time. A week-old set does not need a full fill, just fresh color and shine before date night or a Galentine's date with a friend.\n\nBoth visits are paid at the salon on the day. Book here: {link}\n\nChúc mừng năm mới,\n{salon}",
    dmHeadline: "Tet set + Valentine refresh 💅",
    dm: "Hi! Tet and Valentine's are about a week apart, so I'm offering regulars both chairs in one reply at {salon}: {offer}. Want me to hold your two times?",
    cta: "Hold both my chairs",
    tips: [
      "Start in January: regulars get first pick of pre-Tet chairs, and the Valentine refresh hold is made in the same reply — two visits sold before either deadline does the selling.",
      "Put the two real time pairs in the offer field (for example: 'Tet Wed 10am or Thu 2pm; Valentine Fri 4pm or Sat 11am') — a choice of two gets replies, an open question gets ignored.",
      "The refresh is a short color-change, not a full fill: price it as its own quick service and add a small perk (a gold accent nail) instead of a discount, which comes straight out of the owner's share.",
      "Both visits are paid at the salon on the day — no deposit, no prepaid plan. If you close for Tet, say the exact closed days and book both sides of them.",
    ],
  },
  tax_refund: {
    title: "Tax-refund season upgrade",
    subject: "Treat-yourself season at {salon} 💅",
    smsHeadline: "Treat yourself: upgrade time",
    sms: "{salon}: it's treat-yourself season — {offer}. Go for the full version this visit, paid at the salon on the day. Book: {link}",
    email:
      "Hi there,\n\nIt's treat-yourself season at {salon}: {offer}.\n\nYou did the sensible version all winter. This visit, choose the one you actually want — the fuller set, the longer pedicure, the nail art you saved — or bring a friend and take two chairs side by side.\n\nNo pressure and nothing to pay up front: you pay at the salon on the day, as always. Book here: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Treat-yourself season 💅",
    dm: "Hi! It's treat-yourself season at {salon}: {offer}. Want me to hold your chair — or two, if you bring a friend?",
    cta: "Book my upgrade",
    tips: [
      "Time it late February into March: most e-file refunds arrive within 21 days, and EITC/ACTC refunds held until mid-February mostly land by early March. Send when clients have cash, bridging Valentine's to spring and prom.",
      "Put the upgrade and its price difference in the offer field in your own words (for example: 'a full set instead of a fill, $15 more') plus two real times — a choice of two gets replies, an open question gets ignored.",
      "Raise the ticket, don't discount: a % off comes straight out of the owner's share when techs are paid on the full service total. A small perk (a nail-art accent) protects the margin.",
      "Keep it tasteful: treat-yourself season, never pressure, never tax advice, never a promise about refund timing or amounts. Paid at the salon on the day — no deposit, no prepaid plan, no gift card.",
    ],
  },
  prom_prebook: {
    title: "Prom season pre-book",
    subject: "Prom bookings are open at {salon} 💅",
    smsHeadline: "Prom bookings open",
    sms: "{salon}: prom bookings are open — {offer}. Send a dress photo and we match your set. Book: {link}",
    email:
      "Hi there,\n\nProm bookings are open at {salon}: {offer}.\n\nSend us a photo of your dress and we will match your set to it. Booking with friends? We will seat you side by side, and parents are welcome to stop in. The week of prom goes first, so pick your time early — booking that week (not the morning of) leaves room for a quick fix if you need one.\n\nEveryone pays at the salon on the day. Book here: {link}\n\nSee you for prom,\n{salon}",
    dmHeadline: "Prom bookings open 💅",
    dm: "Hi! Prom bookings are open at {salon}: {offer}. Send me a dress photo and your prom date + how many chairs, and I will line your group up side by side.",
    cta: "Book our prom chairs",
    tips: [
      "Open prom bookings in March: several schools hold prom within the same few April/May weekends, and the Fridays and Saturdays closest to prom fill first. Post last year's looks only with the client's permission.",
      "Put the look, price and two real times in the offer field in your own words (for example: 'Gel-X chrome French, sets from $65, Thu 4pm or Fri 3pm') — a dress-photo match plus side-by-side chairs wins the group reply.",
      "Confirm the headcount the week before with one friendly text to the organizer — that protects the chairs without a deposit. Everyone pays at the salon on the day; no prepaid plan, no gift card.",
      "Prom clients are often young: keep copy parent-welcome, never mention alcohol, and never ask for personal details beyond the booking. A small perk beats a discount, which comes straight out of the owner's share.",
    ],
  },
  graduation_prebook: {
    title: "Graduation season pre-book",
    subject: "Graduation bookings are open at {salon} 🎓",
    smsHeadline: "Graduation bookings open",
    sms: "{salon}: graduation bookings are open — {offer}. Send your school colors and we match your set. Book: {link}",
    email:
      "Hi there,\n\nGraduation bookings are open at {salon}: {offer}.\n\nSend us your school colors and we will match your set to them, photo-ready for cap-and-gown pictures. Booking with mom or your sister? We will seat you side by side. Ceremony-week Saturdays go first, so pick your time early — coming in one to three days before the ceremony (not the morning of) keeps the set fresh and leaves room for a quick fix.\n\nEveryone pays at the salon on the day. Book here: {link}\n\nSee you for graduation,\n{salon}",
    dmHeadline: "Graduation bookings open 🎓",
    dm: "Hi! Graduation bookings are open at {salon}: {offer}. Send me your ceremony date, school colors and how many chairs, and I will line your family up side by side.",
    cta: "Book our graduation chairs",
    tips: [
      "Open graduation bookings right behind prom and Mother's Day: ceremonies land on fixed May/June dates, Saturdays go first, and December graduates need the same early word. Post school-color sets only with the client's permission.",
      "Put the look, price and two real times in the offer field in your own words (for example: 'gel manicure chrome accent, sets from $55, Thu 4pm or Fri 2pm') — school colors plus family chairs side by side wins the reply.",
      "Confirm the chairs ceremony week with one friendly text to the organizer — that protects the block without a deposit. Everyone pays at the salon on the day; no prepaid plan, no gift card.",
      "Graduates can be young: keep copy family-welcome, never mention alcohol, and never ask for personal details beyond the booking. A small perk beats a discount, which comes straight out of the owner's share.",
    ],
  },
  summer_pedicure: {
    title: "Summer pedicure season",
    subject: "Sandal season is open at {salon} ☀️",
    smsHeadline: "Sandal season is open",
    sms: "{salon}: sandal season is open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nSandal season is open at {salon}: {offer}.\n\nPedicures rebook every two to four weeks all summer, so regulars get first pick of times. Heading on vacation? Book the pedicure before you go and we will hold a refresh for right after you are back — sand and pool water are hard on polish. Coming with a friend? We will seat you side by side.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you this summer,\n{salon}",
    dmHeadline: "Sandal season is open ☀️",
    dm: "Hi! Sandal season is open at {salon}: {offer}. Send me two times that suit you — or your travel dates and I will line up the before-and-after pedicures.",
    cta: "Book my summer pedicure",
    tips: [
      "Front-run sandal season two to three weeks before warm weather and travel weekends: pedicure demand surges with open-toe shoes, and regulars who book first fill the chairs that walk-ins would take.",
      "Put the service, price and two real times in the offer field in your own words (for example: 'deluxe spa pedicure gel toes, from $45, Tue 11am or Thu 2pm') — first pick for regulars beats a blanket discount.",
      "Book the vacation pair in one reply: pedicure before the trip, refresh right after return. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of cutting price (paraffin, longer massage, gel toes) — a % discount comes straight out of the owner's share. No medical claims; pain, redness or swelling means see a doctor, not a pedicure.",
    ],
  },
  back_to_school: {
    title: "Back-to-school routine reset",
    subject: "Back to school, back to your routine at {salon} 🎒",
    smsHeadline: "Back-to-school routine reset",
    sms: "{salon}: back to school, back to your routine — {offer}. Reply with a weekday time that suits you. Book: {link}",
    email:
      "Hi there,\n\nBack to school, back to your routine at {salon}: {offer}.\n\nLate August gets busy for families, so we are opening after-school and teacher-friendly weekday times — practical sets that hold up to a busy week. Coming with your student? We will seat you side by side. And while you are here, we will lock your regular September time so the routine never slips.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you this school year,\n{salon}",
    dmHeadline: "Back-to-school routine reset 🎒",
    dm: "Hi! Back to school, back to your routine at {salon}: {offer}. Send me two weekday times that suit you — or book mom-and-student chairs side by side.",
    cta: "Book my back-to-school set",
    tips: [
      "Late August is the quiet stretch (vacations end, school logistics take over, regulars drift until after Labor Day): front-run it two to three weeks before your local first day — timing depends on your school calendar.",
      "Put the service, price and two real weekday times in the offer field in your own words (for example: 'short gel set, from $40, Tue 4:30pm or Thu 5pm') — after-school and teacher chairs are the ones that sit empty.",
      "Lock the September routine slot in the same reply: first-day set now, regular refresh time set before they leave the chair. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a student % discount (simple nail-art accent, cuticle care) — a discount comes straight out of the owner's share. Students can be young: keep copy parent-welcome and never ask for personal details beyond the booking.",
    ],
  },
  halloween_prebook: {
    title: "Halloween / fall nails",
    subject: "Spooky-cute or fall neutral at {salon} 🎃",
    smsHeadline: "Halloween nails open",
    sms: "{salon}: Halloween nails are open — {offer}. Reply with a party-weekend time that suits you. Book: {link}",
    email:
      "Hi there,\n\nOctober nails are open at {salon}: {offer}.\n\nTwo lanes this year — spooky-cute themed sets, and deep fall neutrals if themed is not your thing. Regulars get first pick of party-weekend times; send us a costume or inspo photo and we will match your set. And while you are here, we will lock your after-Halloween refresh into warm fall browns so the set carries into November.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you in October,\n{salon}",
    dmHeadline: "Halloween nails open 🎃",
    dm: "Hi! Halloween nails are open at {salon}: {offer}. Spooky-cute or fall neutral — send me your pick plus two party-weekend times that suit you.",
    cta: "Book my Halloween set",
    tips: [
      "Post designs early in October, simple to bold, and run a vote (spooky-cute vs fall neutral): comments are free reach, and the fall lane keeps clients who skip themed nails booking too.",
      "Put the designs, price and two real party-weekend times in the offer field in your own words (for example: 'tiny ghosts or tortoiseshell, art from $55, Thu 5pm or Fri 4:30pm') — the weekend before Halloween fills first.",
      "Lock the after-Halloween refresh in the same reply: themed set now, warm fall browns for November set before they leave the chair. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, cuticle care) — a discount comes straight out of the owner's share. Keep it cute, never gory.",
    ],
  },
  thanksgiving_prebook: {
    title: "Thanksgiving nails",
    subject: "Cranberry or clean nude with gold at {salon} 🍂",
    smsHeadline: "Thanksgiving nails open",
    sms: "{salon}: Thanksgiving nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nNovember nails are open at {salon}: {offer}.\n\nTwo lanes this year — warm cranberry and espresso, and clean nude with gold if themed is not your thing. Regulars get first pick of the days before Thanksgiving; send us an inspo photo and we will match your set. And while you are here, we will lock your December holiday chair before Christmas week fills.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before Thanksgiving,\n{salon}",
    dmHeadline: "Thanksgiving nails open 🍂",
    dm: "Hi! Thanksgiving nails are open at {salon}: {offer}. Cranberry or clean nude with gold — send me your pick plus two times that suit you.",
    cta: "Book my Thanksgiving set",
    tips: [
      "Open November early and run a vote (cranberry vs clean nude with gold): comments are free reach, and the nude lane keeps clients who skip themed nails booking too — and carries into December.",
      "Text regulars before the public post and put the designs, price and two real times in the offer field in your own words (for example: 'cranberry gloss or clean nude with gold, art from $55, Mon 5pm or Tue 4:30pm') — the Monday to Wednesday before Thanksgiving fills first.",
      "Lock the December holiday chair in the same reply: Thanksgiving set now, December set before Christmas week fills. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, cuticle care) — peak chairs sell at full price, and a discount comes straight out of the owner's share.",
    ],
  },
  christmas_prebook: {
    title: "Christmas nails",
    subject: "Classic red or clean winter neutral at {salon} ✨",
    smsHeadline: "Christmas nails open",
    sms: "{salon}: Christmas nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nThe holiday book is open at {salon}: {offer}.\n\nTwo lanes this year — classic red and gold, and clean winter neutrals if themed is not your thing. Regulars get first pick of Christmas-week times; send us an outfit or inspo photo and we will match your set. And while you are here, we will lock both December chairs: an early-December weekday refresh plus your Christmas set.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before Christmas,\n{salon}",
    dmHeadline: "Christmas nails open ✨",
    dm: "Hi! Christmas nails are open at {salon}: {offer}. Classic red or clean winter neutral — send me your pick plus two times that suit you.",
    cta: "Book my Christmas set",
    tips: [
      "Open the holiday book in November, not December: post designs simple to bold and run a vote (classic red vs clean winter neutral) — comments are free reach, and the neutral lane keeps clients who skip themed nails booking too.",
      "Text regulars before the public post and put the designs, price and two real times in the offer field in your own words (for example: 'velvet red or clean winter nude, art from $55, Tue 5pm or Wed 4:30pm') — the week before Christmas fills first.",
      "Lock both December chairs in the same reply: an early-December weekday refresh plus the Christmas-week set, so the quiet weekday and the peak week fill together. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, cuticle care) — peak chairs sell at full price, and a discount comes straight out of the owner's share.",
    ],
  },
  new_year_prebook: {
    title: "New Year's Eve nails",
    subject: "Sparkle or clean neutral at {salon} ✨",
    smsHeadline: "New Year's nails open",
    sms: "{salon}: New Year's nails are open — {offer}. Reply with a time this week that suits you. Book: {link}",
    email:
      "Hi there,\n\nThe last chairs of the year are open at {salon}: {offer}.\n\nTwo lanes this year — sparkle and chrome, and clean neutrals if themed is not your thing. Regulars get first pick of the last times of the year; send us an outfit or inspo photo and we will match your set. And while you are here, we will lock your January refresh so the set carries into the new year instead of growing out.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before the new year,\n{salon}",
    dmHeadline: "New Year's nails open ✨",
    dm: "Hi! New Year's nails are open at {salon}: {offer}. Sparkle or clean neutral — send me your pick plus two times this week that suit you.",
    cta: "Book my New Year's set",
    tips: [
      "Post designs in the quiet days after Christmas, simple to bold, and run a vote (sparkle vs clean neutral): comments are free reach, and the neutral lane keeps clients who skip themed nails booking too.",
      "Put the designs, price and two real times in the offer field in your own words (for example: 'gold chrome or clean nude, art from $55, Mon 5pm or Tue 4:30pm') — the last days of the year fill first.",
      "Lock the January refresh in the same reply: party set now, refresh two to three weeks later set before they leave the chair. January is the slow month — this is how its chairs get owners in December. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, cuticle care) — a discount comes straight out of the owner's share, and regulars who already love the salon do not need one.",
    ],
  },
  spring_break_prebook: {
    title: "Spring break nails",
    subject: "Pastel or clean spring neutral at {salon} 🌸",
    smsHeadline: "Spring break nails open",
    sms: "{salon}: spring break nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nSpring break nails are open at {salon}: {offer}.\n\nTwo lanes this year — pastel and bright spring color, and clean spring neutrals if themed is not your thing. Regulars get first pick of pre-trip times; send us an inspo photo and we will match your set, timed for the last few days before you leave so it still looks fresh in photos. And while you are here, we will lock your after-trip refresh before you go.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before the trip,\n{salon}",
    dmHeadline: "Spring break nails open 🌸",
    dm: "Hi! Spring break nails are open at {salon}: {offer}. Pastel or clean spring neutral — send me your pick plus two times that suit you.",
    cta: "Book my spring break set",
    tips: [
      "Open the spring break book two to three weeks ahead and run a vote (pastel vs clean spring neutral): comments are free reach, and the neutral lane keeps clients who skip themed nails booking too.",
      "Text regulars before the public post and put the designs, price and two real times in the offer field in your own words (for example: 'pastel chrome or clean spring neutral, art from $55, Wed 5pm or Thu 4:30pm') — the last few days before the trip fill first.",
      "Lock the after-trip refresh in the same reply: pre-trip set now, refresh set before they leave the chair. Sun, sand and pool water wear a set down — the refresh chair gets an owner before the client travels. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, longer massage) — pre-trip chairs are deadline chairs, and a discount comes straight out of the owner's share. Spring-break clients can be young: keep copy parent-welcome and never mention alcohol.",
    ],
  },
  fourth_of_july_prebook: {
    title: "Fourth of July nails",
    subject: "Red, white and blue or clean summer neutral at {salon} 🎆",
    smsHeadline: "Fourth of July nails open",
    sms: "{salon}: Fourth of July nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nFourth of July nails are open at {salon}: {offer}.\n\nTwo lanes this year — red, white and blue, and clean summer neutrals if themed is not your thing. Regulars get first pick of pre-holiday times; send us an inspo photo and we will match your set, with a pedicure that holds up at the beach, lake or pool. And while you are here, we will lock your mid-July refresh before you go.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before the holiday,\n{salon}",
    dmHeadline: "Fourth of July nails open 🎆",
    dm: "Hi! Fourth of July nails are open at {salon}: {offer}. Red, white and blue or clean summer neutral — send me your pick plus two times that suit you.",
    cta: "Book my Fourth of July set",
    tips: [
      "Open the July book in late June and run a vote (red, white and blue vs clean summer neutral): comments are free reach, and the neutral lane keeps clients who skip themed nails booking too.",
      "Text regulars before the public post and put the designs, price, your holiday hours and two real times in the offer field in your own words (for example: 'red chrome or clean summer neutral, art from $55, open July 4 10am-2pm, Wed 5pm or Thu 4:30pm') — whether you are open, on short hours or closed on the holiday is itself the announcement clients search for, so state it plainly and only as you typed it.",
      "Lock the mid-July refresh in the same reply: holiday set now, refresh set before they leave the chair. A patriotic set has a built-in expiry date — the refresh chair gets an owner before the fireworks. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, longer massage) — pre-holiday chairs are deadline chairs, and a discount comes straight out of the owner's share. Family weekend: keep copy family-welcome and never mention alcohol.",
    ],
  },
  labor_day_prebook: {
    title: "Labor Day nails",
    subject: "Last summer set or first fall color at {salon} 🍂",
    smsHeadline: "Labor Day nails open",
    sms: "{salon}: Labor Day nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nLabor Day nails are open at {salon}: {offer}.\n\nTwo lanes this year — one last bright summer set, and the first fall color if September already has you. Regulars get first pick of long-weekend times; send us an inspo photo and we will match your set. And while you are here, we will lock your September routine time before you go, so the rhythm restarts with the season.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before the long weekend,\n{salon}",
    dmHeadline: "Labor Day nails open 🍂",
    dm: "Hi! Labor Day nails are open at {salon}: {offer}. Last bright summer or first fall color — send me your pick plus two times that suit you.",
    cta: "Book my Labor Day set",
    tips: [
      "Open the Labor Day book in late August and run a vote (last bright summer vs first fall color): comments are free reach, and the fall lane starts September bookings before routines restart without you.",
      "Text regulars before the public post and put the designs, price, your holiday hours and two real times in the offer field in your own words (for example: 'espresso or last bright coral, art from $55, open Labor Day 10am-5pm, Fri 5pm or Sat 11am') — whether you are open, on short hours or closed on the holiday is itself the announcement clients search for, so state it plainly and only as you typed it.",
      "Lock the September routine slot in the same reply: Labor Day set now, standing September time set before they leave the chair. Late summer drift ends when routines restart — the routine chair gets an owner before the long weekend. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, longer massage) — long-weekend chairs are deadline chairs, and a discount comes straight out of the owner's share. Family weekend: keep copy family-welcome and never mention alcohol.",
    ],
  },
  memorial_day_prebook: {
    title: "Memorial Day nails",
    subject: "First summer set or clean neutral at {salon} ☀️",
    smsHeadline: "Memorial Day weekend nails open",
    sms: "{salon}: Memorial Day weekend nails are open — {offer}. Reply with a time that suits you. Book: {link}",
    email:
      "Hi there,\n\nMemorial Day weekend booking is open at {salon}: {offer}.\n\nTwo lanes this year — the first bright summer set with a sandal-ready pedicure, and a clean neutral if you prefer the quiet lane. Regulars get first pick of long-weekend times; send us an inspo photo and we will match your set. And while you are here, we will lock your June refresh time before you go, so summer stays on rhythm.\n\nPaid at the salon on the day. Book here: {link}\n\nSee you before the long weekend,\n{salon}",
    dmHeadline: "Memorial Day weekend nails open ☀️",
    dm: "Hi! Memorial Day weekend nails are open at {salon}: {offer}. First bright summer set or clean neutral — send me your pick plus two times that suit you.",
    cta: "Book my Memorial Day set",
    tips: [
      "Open the Memorial Day book in early to mid-May and run a vote (first bright summer set and sandal-ready pedicure vs clean neutral): comments are free reach, clients book pedicures two to three weeks ahead of travel weekends, and the neutral lane keeps clients who skip the theme booking too.",
      "Text regulars before the public post and put the designs, price, your holiday hours and two real times in the offer field in your own words (for example: 'bright coral or clean neutral, art from $55, open Memorial Day 10am-5pm, Fri 5pm or Sat 11am') — some salons close, some run short hours, so whether you are open is itself the announcement clients search for; state it plainly and only as you typed it.",
      "Lock the June/summer routine refresh in the same reply: holiday set now, standing summer time set before they leave the chair. The first summer set becomes a standing summer chair instead of a one-off. Two visits locked, each paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (free accent nail, longer massage) — long-weekend chairs are deadline chairs, and a discount comes straight out of the owner's share. Memorial Day is a remembrance holiday: keep copy light, respectful and family-welcome, never party-framed, never mention alcohol.",
    ],
  },
  fathers_day_prebook: {
    title: "Father's Day pre-book",
    subject: "Two chairs for you and dad at {salon} 💙",
    smsHeadline: "Father's Day dad-and-me chairs open",
    sms: "{salon}: Father's Day chairs are open — {offer}. Reply with a time that suits you both. Book: {link}",
    email:
      "Hi there,\n\nFather's Day booking is open at {salon}: {offer}.\n\nTwo ways to do it — take two chairs side by side, you and dad, or send dad in solo for his first pedicure or manicure: clean buffed nails, a longer massage, no polish unless he asks. Dads, stepdads and grandpas all welcome. Regulars get first pick of Father's Day weekend times, and while you are here we will lock dad's next visit before you go, so his first pedicure becomes a summer routine.\n\nBoth chairs paid at the salon on the day. Book here: {link}\n\nSee you and dad soon,\n{salon}",
    dmHeadline: "Father's Day dad-and-me chairs open 💙",
    dm: "Hi! Father's Day chairs are open at {salon}: {offer}. Two chairs side by side for you and dad, or dad solo — send me your pick plus two times that suit you.",
    cta: "Book our Father's Day chairs",
    tips: [
      "Open the Father's Day book in early June and aim the post at regulars buying for dad: the buyer is usually a wife or daughter who already sits in your chairs, so she books two chairs side by side — or sends dad in solo for his first pedicure.",
      "Text regulars before the public post and put dad's service, price and two real times in the offer field in your own words (for example: 'dad-and-me pedicures $70 for two, Sat 11am or Sun 10am') — a specific pair of times gets a reply, a vague announcement does not.",
      "Lock dad's next visit or summer routine in the same reply: salons that run Father's Day men's services see male clientele keep trickling in year-round, so the first pedicure becomes a standing summer chair instead of a one-off. Both visits paid at the salon on the day; no prepaid plan, no gift card.",
      "Add value instead of a % discount (a free longer massage for dad) — the industry reflex is gift cards and 10% off flyers, and a discount comes straight out of the owner's share. Keep copy family-welcome, honor father figures, stepdads and grandpas too, and never mention alcohol.",
    ],
  },
  standing_appointment: {
    title: "Standing appointment",
    subject: "Your standing chair at {salon} 💅",
    smsHeadline: "Your standing chair, same time every cycle",
    sms: "{salon}: want your chair held on your usual rhythm — {offer}. Reply YES and we will hold it; move any visit with one reply. Book: {link}",
    email:
      "Hi there,\n\nYou already come back on a rhythm, so let us make it effortless: a standing appointment at {salon} — {offer}.\n\nSame day, same time, your chair held before the weekend book fills. We send a reminder before every visit, and moving or skipping one visit is a single reply — no pressure, no lock-in. Each visit is paid at the salon on the day, just like always.\n\nReply and we will set your standing time: {link}\n\nSee you on rhythm,\n{salon}",
    dmHeadline: "Standing chairs open 💅",
    dm: "Hi! Standing chairs are open at {salon}: {offer}. Same time on your usual rhythm, reminder before each visit, move any visit with one reply. Want me to hold yours?",
    cta: "Hold my standing chair",
    tips: [
      "Offer the standing chair at checkout first, while the set is fresh: regulars who rebook one visit at a time drift in slow months, but a standing same-time slot survives January because the decision is already made.",
      "Put the service, cadence and the exact standing time in the offer field in your own words (for example: 'gel fill every 3 weeks, Sat 11am') — a named rhythm and time gets a YES, a vague invite does not. Only state what you can really hold.",
      "Sell the easy exit out loud: reminder before every visit, move or skip with one reply, no lock-in. A standing appointment with an easy exit is kept; one that feels like a contract is refused.",
      "Never turn it into a prepaid plan, membership or gift card, and skip the % discount — each visit is paid at the salon on the day, and a discount comes straight out of the owner's share. The perk is the held chair itself.",
    ],
  },
  aftercare: {
    title: "Aftercare",
    subject: "Make your set last — aftercare from {salon} 💅",
    smsHeadline: "Your aftercare, in writing",
    sms: "{salon}: keep your set beautiful — {offer}. Book your return before it grows out: {link}",
    email:
      "Hi there,\n\nThank you for coming to {salon}. What you do in the first week decides how long your set lasts, so here is your aftercare in writing: {offer}.\n\nCuticle oil every day, gloves for dishes and cleaning, and please never pick or peel — peeling takes your own nail with it. If anything chips or lifts, message us a photo first and we will take care of it; pain, redness or swelling means see a doctor, then let us know.\n\nBook your next visit before this set grows out: {link}\n\nSee you on rhythm,\n{salon}",
    dmHeadline: "Aftercare that makes it last 💅",
    dm: "Hi! Your aftercare from {salon}: {offer}. Oil every day, gloves for wet work, never peel — and message us a photo first if anything lifts.",
    cta: "Book my return visit",
    tips: [
      "Send aftercare in writing the same day, while she still loves the set: clients who follow written aftercare keep sets longer and ask for fewer repairs, and the written card is the paper trail that makes any fix conversation easy instead of an argument.",
      "Put your free-fix window, return rhythm and oil in the offer field in your own words (for example: 'free fixes within 7 days with a photo, back in about 3 weeks, cuticle oil pen at the front desk') — only state a window you really honor.",
      "Ask for a photo before any fix decision and check in once a few days later: a small lift caught early is a short fix, while a peeled set is a rescue that eats a paying chair.",
      "The return date inside the aftercare text is the rebook anchor — name it every time. Never attach a deposit, prepaid plan, membership or gift card, and make no medical claims; pain, redness or swelling means see a doctor.",
    ],
  },
  walkin_wait: {
    title: "Walk-in wait",
    subject: "Walk-ins welcome — we text you when your chair opens 💅",
    smsHeadline: "Your chair, without the waiting room",
    sms: "{salon}: {offer}. Reply with your service and we will text you once when a chair opens: {link}",
    email:
      "Hi there,\n\nWalk-ins are welcome at {salon}: {offer}.\n\nBusy days mean a wait, and we would rather quote it honestly than keep you guessing in the waiting area. Leave your number at the counter, run an errand nearby, and we send exactly one text the moment a chair opens. If today stays full, we book tomorrow in the same thread so you skip the wait entirely.\n\nBook ahead or just walk in: {link}\n\nSee you soon,\n{salon}",
    dmHeadline: "Walk-ins welcome 💅",
    dm: "Hi! Walk-ins are welcome at {salon}: {offer}. Leave your number and we text you once when a chair opens — no waiting room, no guessing.",
    cta: "Book my chair",
    tips: [
      "The walk-in at your counter is the cheapest client you will ever get — she already chose you. Told only 'about 40 minutes' she walks to the next salon on Google and may become their regular; an honest quote plus one promised text keeps her nearby.",
      "Put today's real wait and hold in the offer field in your own words (for example: 'about a 30-minute wait today, we hold your chair 10 minutes after we text') — only state a wait and hold you will really honor, and update it when the day changes.",
      "Promise exactly one text to the number she gave for this, then keep the promise. One text fills today's gap; a second marketing text burns the trust that made her leave the number.",
      "If today never opens, book tomorrow in the same thread before she cools off — a tomorrow chair beats a lost client. Never attach a deposit, prepaid plan, membership or gift card; she pays at the salon on the day.",
    ],
  },
  tech_callout: {
    title: "Tech call-out rescue",
    subject: "A change today — two real choices from {salon} 💅",
    smsHeadline: "Two real choices, reply 1 or 2",
    sms: "{salon}: {offer}. Reply 1 or 2 and your chair is saved: {link}",
    email:
      "Hi there,\n\nA change on our side at {salon}: {offer}.\n\nWe are sorry for the short notice, and we would rather give you two real choices than a vague apology. Reply 1 for another tech today, or 2 for your usual tech's next opening — nothing moves until you choose, and there is no surprise tech waiting at the chair.\n\nPick your chair here: {link}\n\nThank you for rolling with us,\n{salon}",
    dmHeadline: "Two real choices 💅",
    dm: "Hi! A change today at {salon}: {offer}. Reply 1 or 2 and we will confirm right away — nothing moves without your reply.",
    cta: "Reply 1 or 2",
    tips: [
      "Start with the book, not the phone: list every affected client, then find two real options for each before texting anyone. Never contact a client until the same message can offer a real alternative — another tech today, or her usual tech's next opening.",
      "Put both real times and both tech names in the offer field in your own words (for example: 'Maya today at 3pm, or Jess Thursday at 11am') — only state times and names you will really honor, and update it as chairs fill.",
      "Apologize once, never share why the tech is out, and never move anyone without their reply. A surprise tech at the chair loses the client twice: once for the switch, once for the surprise. Call anyone booked within about 3 hours, then text so it is in writing.",
      "No reply gets one call before her time; cancelled gets one next-morning text with first pick, then stop. Never attach a deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  late_arrival: {
    title: "Late arrival rescue",
    subject: "Your chair at {salon} is held just for you 💅",
    smsHeadline: "Running late? Text us, we will make a plan",
    sms: "{salon}: {offer}. Reply here if you are running behind: {link}",
    email:
      "Hi there,\n\nYour chair at {salon} is held just for you: {offer}.\n\nOne kind heads-up so there are no surprises: if you arrive well past your time, we may need to shorten your service or find you a new time, so the next client is not kept waiting. Running behind? Just reply here and we will make a plan together — a simpler set today, or a new time for the full service. Please drive safe and never rush for us.\n\nSee you soon,\n{salon}",
    dmHeadline: "Running late? 💅",
    dm: "Hi! Your chair at {salon} is held just for you. Running behind? Message us here and we will make a plan — simpler set today or a new time. Drive safe!",
    cta: "Text us if you're late",
    tips: [
      "One late client pushes every chair after her — the cascade, not the single appointment, is where the day's money leaks. Pick one grace number (10 or 15 minutes is the published salon standard) and put the same warm line in every confirmation and reminder: a late policy only works if she saw it before she was late.",
      "Put your real grace period and simpler-service option in the offer field in your own words (for example: 'we hold your chair 10 minutes; after that a clean one-color set today, or a new time for the full set') — only state a number and options you will really honor for everyone, every time.",
      "In the moment, greet her warmly first and state the plan, not the problem: two real choices, reply 1 or 2 — simpler set today, or a new time for the full service. Never lecture, never guilt, and tell her to drive safe; a rushed client is worse than a late one.",
      "No late fee, deposit, prepaid plan, membership or gift card — she pays at the salon on the day. The win is the day staying on time and the next client never waiting, not a penalty that costs you the regular.",
    ],
  },
  no_show: {
    title: "No-show rescue",
    subject: "We missed you at {salon} — hope you are okay 💅",
    smsHeadline: "We missed you today — want a new chair?",
    sms: "{salon}: {offer}. Reply 1 or 2 for a new time: {link}",
    email:
      "Hi there,\n\nWe missed you at {salon} today and just wanted to check you are okay: {offer}.\n\nLife happens — no stress and no apology needed. If you would like a new chair, reply with a day that suits you (or 1 or 2 if we offered two times) and we will hold it for you. If now is not the right season, no hard feelings; our door stays open.\n\nTake care,\n{salon}",
    dmHeadline: "We missed you today 💅",
    dm: "Hi! We missed you at {salon} today and hope you are okay. Want us to hold a new chair? Reply with a day that suits you — no stress at all.",
    cta: "Reply for a new chair",
    tips: [
      "Most salons quietly accept a 10–15% no-show rate; at a $65 ticket, three missed chairs a week is roughly $10,000 a year from one chair. The recovery most owners skip: reach out the same day, warmly — about a third of one-time no-shows rebook when the salon checks in instead of writing them off.",
      "Put two real rebook times in the offer field in your own words (for example: 'we missed you today — Thu 2pm or Fri 10am, reply 1 or 2') — only offer times you will really hold, and check she is okay before you sell anything.",
      "One same-day text, one gentle follow-up the next morning, then stop. Never guilt, lecture or keep messaging; a client who feels shamed never comes back, and the regular is worth more than the one chair.",
      "A second no-show gets a kind boundary, not a penalty: the next chair is confirmed by reply the day before, or released to the waitlist. No no-show fee, deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  running_behind: {
    title: "Running behind rescue",
    subject: "Quick heads-up from {salon} — come a little later, skip the wait 💅",
    smsHeadline: "Running behind today — new arrival time inside",
    sms: "{salon}: {offer}. Reply 1 to come later, 2 to move it: {link}",
    email:
      "Hi there,\n\nQuick heads-up from {salon}: {offer}.\n\nWe would rather tell you now than have you wait here — your chair is still yours, just a calmer arrival. If a later start throws off your day, reply and we will find a better time this week, no stress either way.\n\nThank you for understanding,\n{salon}",
    dmHeadline: "Running a little behind today 💅",
    dm: "Hi! Quick heads-up from {salon}: we are running a little behind, so please come a bit later and walk straight into the chair — no wait. Reply if a later start does not work and we will move it.",
    cta: "Reply 1 or 2",
    tips: [
      "Sets run over all the time — a removal takes longer than booked, the art gets detailed. The delay is not what loses the client; the ambush is. A client warned before she leaves home feels looked after, while a client who discovers the wait in your lobby is the one who leaves the bad review.",
      "Put the concrete new arrival time in the offer field in your own words (for example: 'running about 20 minutes behind — come at 3:20 instead of 3:00, no wait'). A new time beats a delay number: she can plan around 3:20, she cannot plan around '20 minutes'.",
      "Send the moment you know, apologize once, and do not over-explain why or name the client before her. Past about 30 minutes, add the real exit — come later, or move the visit, reply 1 or 2 — most will push the time, and the ones who cannot will remember you offered.",
      "After she waits, one warm thank-you that rebooks the next chair banks the goodwill. No deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  double_booked: {
    title: "Double-booked rescue",
    subject: "Honest heads-up from {salon} — we double-booked, here is the fix 💅",
    smsHeadline: "We double-booked your chair — two choices inside",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nHonest heads-up from {salon}: {offer}.\n\nThat mistake is on us, not you. Whichever you pick, we will take great care of you — and your next chair gets first pick of the book.\n\nThank you for understanding,\n{salon}",
    dmHeadline: "We double-booked — here is the fix 💅",
    dm: "Hi! Honest heads-up from {salon}: we double-booked your chair and that is on us. Keep today with another tech, or take first pick of a priority time — reply 1 or 2, whichever suits your day.",
    cta: "Reply 1 or 2",
    tips: [
      "Two clients, one chair: the mistake is not what loses her — feeling brushed off is. The client who gets a verdict leaves the review and never returns; the client who gets honesty and a choice stays.",
      "Put both real options in the offer field in your own words (for example: 'we double-booked today 3pm — keep today with Anna, or Thu 2pm held for you first, reply 1 or 2'). Only offer a tech and a time you will really hold.",
      "Own it in one plain sentence and send the moment you catch it — before she arrives saves her the trip. Never blame the other client, the app or the front desk, and never make her feel she is the extra one.",
      "Afterwards, one make-it-right text that holds her next chair at first pick turns your worst day into proof you take care of people. No deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  weather_closure: {
    title: "Weather closure rescue",
    subject: "Snow day at {salon} — safety first, your chair is moved not lost 💅",
    smsHeadline: "Closed for weather — two makeup times inside",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nWeather update from {salon}: {offer}.\n\nYour safety comes first — please do not travel if your route feels unsafe. Clients moved by the closure choose their makeup times first, in the order they were booked.\n\nStay warm and safe,\n{salon}",
    dmHeadline: "Snow day — your chair is moved, not lost 💅",
    dm: "Hi! Weather update from {salon}: we are closed for safety, and your appointment is moved, not lost. Storm clients get first pick of makeup times — reply 1 or 2, whichever suits your week.",
    cta: "Reply 1 or 2",
    tips: [
      "One storm can put a whole day of chairs at risk, and displaced fills that slip past their 2–3 week window quietly never rebook. The closure decision does not save the book — the message does.",
      "Heads-up the evening before, then one clear call early in the morning — never a stream of maybes. Put the weather and two real makeup times in the offer field in your own words (for example: 'closed today for the snow storm — reply 1 for Thu 2pm or 2 for Sat 11am'). Only offer times you will really hold.",
      "Safety first in plain words: tell her not to travel on unsafe roads, and give storm clients first pick in their original booking order so nobody has to ask. A vague 'let me know what works' loses the day.",
      "When you reopen, one warm text giving displaced clients first pick closes the loop before a competitor does. No deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  fully_booked: {
    title: "Fully booked capture",
    subject: "Fully booked at {salon} — your next two openings inside 💅",
    smsHeadline: "Fully booked — two real openings inside",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nThank you for choosing {salon}: {offer}.\n\nBook the sure thing now and you can stop calling around — if a sooner chair opens, you move up first.\n\nThank you for thinking of us,\n{salon}",
    dmHeadline: "Fully booked — here are your openings 💅",
    dm: "Hi! Thank you for choosing {salon}. We are fully booked right now, but our next two real openings are easy to claim — reply 1 or 2 and the chair is held for you.",
    cta: "Reply 1 or 2",
    tips: [
      "A vague 'sorry, we're full' sends her straight to the next salon on Google. The salon that answers with a real time first usually wins the booking — full today should mean booked tomorrow, not lost.",
      "Put the full stretch and two real next openings in the offer field in your own words (for example: 'fully booked this weekend — reply 1 for Tue 10am or 2 for Thu 2pm, held until tonight'). Only offer openings and a hold you will really keep.",
      "Thank her, say plainly what is full, and book the sure thing now — then move her up first if a chair opens. Offer a cancellation list only if you really work one; a list nobody checks is worse than no list.",
      "Regulars hear about openings first, so a regular asking for an extra visit never competes with a stranger. No discount for being full, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  tech_vacation: {
    title: "Tech vacation capture",
    subject: "Your tech at {salon} is away soon — regulars hear it first 💅",
    smsHeadline: "Away soon — two chairs held for regulars",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nA heads-up from {salon}: {offer}.\n\nBook before she goes or claim her first week back — either way your rhythm stays on track, and we will look after you while she is away.\n\nThank you for being a regular,\n{salon}",
    dmHeadline: "Away soon — your chair is held 💅",
    dm: "Hi! Your tech at {salon} will be away soon, and her regulars hear it first — reply 1 for a chair before she goes, or 2 for her first week back.",
    cta: "Reply 1 or 2",
    tips: [
      "A long trip puts every regular's fill cycle inside the gap. Tell regulars three to six weeks ahead, personally — a message that ends with a choice gets answered, an announcement gets read and forgotten.",
      "Put the away length, two real times and the cover plan in the offer field in your own words (for example: 'Linh is away about a month — reply 1 for Thu 2pm before she goes, or 2 for Tue 10am her first week back; Mai, who she trusts, has her notes'). Only name a cover tech who really agreed.",
      "Open her first week back to regulars before anyone else, and when she returns, text regulars first — no guilt for anyone who saw the cover tech, either chair is fine.",
      "Never share why she is away beyond what she wants shared. No blanket discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  tech_departure: {
    title: "Tech departure rescue",
    subject: "A change at {salon} — your chair and your notes are safe 💅",
    smsHeadline: "She moved on — your book stays",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nAn honest note from {salon}: {offer}.\n\nWe wish her well, and we would love to keep looking after you — same chair, same usual set, no starting over.\n\nThank you for being a regular,\n{salon}",
    dmHeadline: "Your chair is safe with us 💅",
    dm: "Hi! Your tech at {salon} has moved on, and we wish her well. Meet the tech who will look after you — your notes are saved here. Reply 1 or 2 for your next chair.",
    cta: "Reply 1 or 2",
    tips: [
      "Reach her clients in the first 48 hours, before they go looking for her: clients booked in the next two weeks first, then her regulars, one personal text each — only to clients who agreed to salon messages.",
      "Put the new tech, the saved notes and two real times in the offer field in your own words (for example: 'Linh has moved on — Mai will look after you, your usual color and shape are saved here, reply 1 for Thu 2pm or 2 for Sat 11am'). Only claim notes you really kept.",
      "Brief, warm and honest: never criticise her, never share why she left or where she went, and never pretend she is just away. If a client follows her, wish her well and leave the door open.",
      "No blanket discount to win her back, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  salon_move: {
    title: "Salon move rescue",
    subject: "We are moving, {salon} regulars — your chair comes with us 💅",
    smsHeadline: "New door, same regulars",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nHappy news from {salon}: {offer}.\n\nSame team, same phone number, same chair with your name on it — only the door changes. Regulars get first pick of the first chairs at the new place.\n\nThank you for following us,\n{salon}",
    dmHeadline: "We are moving — come with us 💅",
    dm: "Hi! {salon} is moving to a new home. Same team who knows your color and shape — regulars get first pick of the first chairs. Reply 1 or 2 for yours.",
    cta: "Reply 1 or 2",
    tips: [
      "Three touches keep the book: a calm heads-up two to three weeks before, a note around the last day at the old spot, and an opening-day message — clients booked in the first week also get a reminder that their appointment is at the new location, same time. Only to clients who agreed to salon messages.",
      "Put the timing, new address, parking and two real times in the offer field in your own words (for example: 'we open at the new place in about two weeks, same plaza a few doors down, easy parking out front — reply 1 for Thu 2pm or 2 for Sat 11am'). Only state an address, date or parking detail that is really true.",
      "Three facts carry it: we are moving, here is where and when, here is how to book. A late announcement reads like an emergency; an early one reads like a business opening.",
      "No blanket discount for following you, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  salon_anniversary: {
    title: "Salon anniversary thank-you",
    subject: "Thank you for being part of {salon} — regulars hear first 💅",
    smsHeadline: "Our anniversary, your first pick",
    sms: "{salon}: {offer}. Reply 1 or 2: {link}",
    email:
      "Hi there,\n\nWe are celebrating at {salon}: {offer}.\n\nClients like you are the reason we are still here, so regulars hear first — before we post it anywhere. Pick a quiet weekday chair, bring a friend if you like, and let us say thank you properly.\n\nWith gratitude,\n{salon}",
    dmHeadline: "Our anniversary — regulars first 💅",
    dm: "Hi! {salon} is celebrating our anniversary and regulars hear first, before we post it. A small thank-you in a quiet weekday chair — reply 1 or 2 for yours.",
    cta: "Reply 1 or 2",
    tips: [
      "Layer it, do not blast it: regulars a week before the public, then clients who went quiet (an anniversary is the softest reason to return), then public — by then the first chairs are taken, which is the best advertisement. Only to clients who agreed to salon messages.",
      "Put the milestone, celebration window, signature service, thank-you perk and two real quiet-slot times in the offer field in your own words (for example: 'three years this week — a free accent nail with your usual set, reply 1 for Tue 10am or 2 for Thu 2pm'). Only state years, dates or a perk that are really true.",
      "Story first, not a sale: one honest line about how the salon started thanks clients better than any percentage. A blanket discount teaches clients to wait for the next sale, and every discount dollar comes out of the owner's share while techs are paid on the original service total.",
      "No deposit, prepaid plan, membership or gift card — she pays at the salon on the day, and a friend she brings pays on the day too.",
    ],
  },
  retail_take_home: {
    title: "Take-home retail",
    subject: "The aftercare from your visit can go home with you 💅",
    smsHeadline: "Take-home care at the desk",
    sms: "{salon}: {offer}. Reply and we will set one aside for your next visit: {link}",
    email:
      "Hi there,\n\nA quick note from {salon}: {offer}.\n\nIt is the same care we use on you in the chair, in a size that lives in your bag — a few seconds a day keeps your set looking fresh between visits. Pick it up at your next appointment, or swing by any day we are open and pay at the desk.\n\nSee you soon,\n{salon}",
    dmHeadline: "Take-home care, now at the desk 💅",
    dm: "Hi! The aftercare we use on you in the chair at {salon} can go home with you now — ask at the desk next time you are in, or reply and we will set one aside with your name on it.",
    cta: "Reply to set one aside",
    tips: [
      "One product per appointment, the one she just felt on her own nails — cuticle oil first. Apply it during the service, hand her the bottle while the set cures, name the price once, and make no easy: aftercare advice converts, a sales pitch does not. Only to clients who agreed to salon messages.",
      "Put the product, the simple routine and the price in the offer field in your own words (for example: 'cuticle oil pens at the desk, $14 — a drop on each nail before bed keeps cuticles from looking dry between fills'). Only state a product, routine or price that is really true.",
      "Refills are the quiet repeat sale: a consumable she finishes is a reason to return. Nudge buyers before the bottle runs dry and have a fresh one waiting at her next visit — and pay techs a small retail commission so the recommendation actually happens.",
      "No bundle discount, no medical claims, and no deposit, prepaid plan, membership or gift card — she pays at the desk when she picks it up.",
    ],
  },
  new_neighbor_welcome: {
    title: "New neighbor welcome",
    subject: "New to the neighborhood? Your nail home is nearby 💅",
    smsHeadline: "Welcome to the neighborhood",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nWelcome to the neighborhood from {salon}: {offer}.\n\nFinding your places takes a few weeks, so here is one sorted. Start with one visit, meet the team, and we will book your next chair before you leave so the rhythm sticks.\n\nSee you soon,\n{salon}",
    dmHeadline: "New here? Start with a welcome visit 💅",
    dm: "Hi! New to the area? {salon} would love to be your nail home — reply with a day that suits you and we will hold your first chair.",
    cta: "Reply with a day",
    tips: [
      "Win her in the first weeks: a new mover chooses her salon early, then rebooks every two to three weeks. Start with three partners within a short drive — a leasing office, a realtor, the hair salon or gym nearby — and give each a small stack of welcome cards they can hand over in one sentence. Keep their cards at your desk in return.",
      "Put the partner, first service, welcome perk, directions and two real openings in the offer field in your own words (for example: 'welcome cards at the leasing office next door, gel manicure first visit, free accent nail, easy parking out front, Thu 2pm or Sat 11am, reply 1 or 2'). Only state a partner, perk, direction or time that is really true.",
      "Consent first: the partner hands the card over — never ask for or buy anyone's contact details, and only message neighbors who asked to hear from the salon. One gentle follow-up while she settles in, then stop.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  just_engaged: {
    title: "Just engaged",
    subject: "Congratulations! Your ring-photo set is waiting 💅",
    smsHeadline: "Just engaged? Congrats!",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nCongratulations from {salon}: {offer}.\n\nFrom ring photos to the aisle, we would love to be your nail home — stay on your usual rhythm through planning, and when the big day gets close we will line up chairs for your whole party side by side.\n\nSee you soon,\n{salon}",
    dmHeadline: "She said yes — ring-ready nails 💅",
    dm: "Hi! Congratulations on the engagement! {salon} would love to do your first ring-photo set — reply with a day that suits you and we will hold a chair.",
    cta: "Reply with a day",
    tips: [
      "December is proposal month: about 40% of proposals land between Thanksgiving and Valentine's Day, and most couples start planning within weeks. Post one ring-ready set now, and text every regular who shared her happy news — the salon she picks this week keeps her through the wedding.",
      "Put the look, photo moment, service, congrats perk and two real openings in the offer field in your own words (for example: 'soft French ring-photo set before your engagement photos, free accent nail, Thu 2pm or Sat 11am, reply 1 or 2'). Only state a look, moment, perk or time that is really true.",
      "Consent first: only message a bride-to-be who shared her news with the salon or asked to hear from you — never scrape or buy engagement announcements. One congrats, one photo-moment invite, then her usual rhythm.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  quinceanera: {
    title: "Quinceañera court",
    subject: "Her quinceañera set, matched to the dress 💅",
    smsHeadline: "Planning a quinceañera?",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nPlanning a quinceañera? {salon} would love to help: {offer}.\n\nBring a photo or swatch of the dress and we will match her set to it, seat her damas and mom side by side, and time the fresh set a few days before the celebration so it is flawless for every photo.\n\nSee you soon,\n{salon}",
    dmHeadline: "Quinceañera court chairs 💅",
    dm: "Hi! Planning a quinceañera? {salon} seats her damas and mom side by side and matches her set to the dress — reply with a day that suits your family and we will hold the row.",
    cta: "Reply with a day",
    tips: [
      "Win the court in planning season: families plan the look months ahead, groups of five or more book three to five weeks out with one contact person, and the set itself lands one to three days before the celebration. Post one dress-matched set now and invite a dress photo — the salon picked early seats the whole row.",
      "Put the look, who sits side by side, service, family perk and two real openings in the offer field in your own words (for example: 'dress-matched blush with rhinestones, her damas and mom side by side, free accent nail, Thu 2pm or Sat 11am, reply 1 or 2'). Only state a look, court size, perk or time that is really true.",
      "Family-welcome always: speak to the family planning the day, keep one contact person for the whole court, agree the base style before the day, and never mention alcohol. Only message a family who shared their news or asked to hear from you.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — everyone pays at the salon on the day.",
    ],
  },
  baby_shower: {
    title: "Baby shower",
    subject: "A soft set for the mom-to-be 💅",
    smsHeadline: "Planning a baby shower?",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nPlanning a baby shower? {salon} would love to help: {offer}.\n\nWe seat mom-to-be and her favorite people side by side, match a soft set to the shower theme, and keep the pace comfortable and unhurried. Please tell your tech she is expecting, and check with her doctor first if she has any concerns.\n\nSee you soon,\n{salon}",
    dmHeadline: "Baby shower chairs 💅",
    dm: "Hi! Planning a baby shower? {salon} seats mom-to-be and her friends side by side with a soft set matched to the theme — reply with a day that suits your group and we will hold the row.",
    cta: "Reply with a day",
    tips: [
      "Win the shower early: a host usually organizes for the mom-to-be, small groups book one to two weeks ahead (larger groups earlier), and guest count plus services agreed before the day keep every chair ready together. One message to the host takes the nails off her planning list.",
      "Put the look, who sits side by side, service, host perk and two real openings in the offer field in your own words (for example: 'soft pastel with a tiny bow accent, mom-to-be and her closest friends side by side, free accent nail, Thu 2pm or Sat 11am, reply 1 or 2'). Only state a look, group size, perk or time that is really true.",
      "Comfort first: invite her to tell the tech she is expecting, keep chairs comfortable and the pace unhurried, and suggest checking with her doctor if she has any concerns. Never claim products are pregnancy-safe, never mention alcohol, and only message a host or mom-to-be who shared the news or asked to hear from you.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — everyone pays at the salon on the day.",
    ],
  },
  team_appreciation: {
    title: "Team appreciation",
    subject: "A weekday row for your whole team 💅",
    smsHeadline: "Planning a team thank-you?",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nPlanning a team thank-you? {salon} would love to help: {offer}.\n\nWe seat coworkers side by side on a calm weekday, keep services to a short set menu so everyone finishes together, and one organizer is all it takes — no group-chat chaos.\n\nSee you soon,\n{salon}",
    dmHeadline: "Team day chairs 💅",
    dm: "Hi! Planning a team thank-you? {salon} seats coworkers side by side on a calm weekday with a short set menu — reply with a day that suits your team and we will hold the row.",
    cta: "Reply with a day",
    tips: [
      "Win the organizer early: team days are planned about three weeks out, and the calm weekday row (Monday/Tuesday, weekday afternoons) is the product — off-peak chairs at full price instead of a Saturday discount. One simple plan beats a dozen separate bookings.",
      "Put the occasion, who sits side by side, service menu, organizer perk and two real openings in the offer field in your own words (for example: 'a quarterly team thank-you, your whole team side by side, free accent nail, Tue 10am or Wed 2pm, reply 1 or 2'). Only state an occasion, group size, perk or time that is really true.",
      "Consent first: only message an organizer who asked, or a regular who offered the intro — never scrape or buy employee contacts and never message a whole staff list. Ask about accessibility needs ahead of the day, keep everyone welcome, and never mention alcohol at a work event.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — payment is settled at the salon on the day. Thank the organizer after, and offer the same row next quarter.",
    ],
  },
  competition_team: {
    title: "Competition team",
    subject: "A whole row for the team + moms 💅",
    smsHeadline: "Comp season nails?",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nCompetition season is here, and {salon} would love to help: {offer}.\n\nWe seat the team and their moms side by side, keep sets short and stage-ready in team colors, and check the coach's nail rules first — one booking, everyone photo-ready together.\n\nSee you soon,\n{salon}",
    dmHeadline: "Comp week chairs 💅",
    dm: "Hi! Comp season is here — {salon} seats the team and their moms side by side, short stage-ready sets in team colors, coach rules checked first. Reply with a day before the comp and we will hold the row.",
    cta: "Reply with a day",
    tips: [
      "Win the team mom early: cheer/dance comp season peaks January–March, right when chairs sit quiet. One parent books the whole row at full price, and the same row rebooks every few weeks all season.",
      "Put the competition, who sits side by side, service, team-mom perk and two real openings in the offer field in your own words (for example: 'the next regional, the whole squad and their moms, free accent nail, Thu 4pm or Fri 5pm, reply 1 or 2'). Only state a competition, group size, perk or time that is really true.",
      "Consent first: only message a team mom or coach who asked, or a regular who offered the intro — never scrape team rosters and never message a whole parent list. Parent-welcome always, never mention alcohol, and always check the coach's nail rules first — many teams require short or neutral nails on stage.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — everyone pays at the salon on the day. Thank the team mom after, and offer the same row for the next comp.",
    ],
  },
  job_interview: {
    title: "Job interview / new job",
    subject: "Interview-ready nails, one calm visit 💅",
    smsHeadline: "Interview coming up?",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nJanuary is job-search season, and {salon} would love to help: {offer}.\n\nWe keep the set short, neat and polished — booked a day or two before so it looks fresh but settled, and a gel finish lasts through several rounds. Got the job? The first-week chair can become your usual rhythm.\n\nSee you soon,\n{salon}",
    dmHeadline: "Interview-week chairs 💅",
    dm: "Hi! Interview coming up? {salon} does clean, polished sets timed a day or two ahead — sheer nude, soft pink or clean French, nothing that steals focus. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "January is peak job-search season, right when chairs sit quiet. The money is the arc: interview-week set at full price, a final-round refresh, then the first week at the new job becomes her usual rhythm.",
      "Put the career moment, look, service, small perk and two real openings in the offer field in your own words (for example: 'your interview this week, sheer nude short and polished, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state a moment, look, perk or time that is really true.",
      "Privacy first: only message a client who shared her news or asked to hear from the salon — job hunting is private, never scrape job boards or profiles, never name an employer, never assume why she is looking, and never promise an interview outcome.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day. Congratulate her after, and offer the standing rhythm.",
    ],
  },
  healthcare_nails: {
    title: "Healthcare / nurse-friendly nails",
    subject: "Short, neat, policy-first — a chair between shifts 💅",
    smsHeadline: "Healthcare hands, cared for",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nIf you work in healthcare, {salon} keeps a nurse-friendly chair: {offer}.\n\nYour workplace policy always comes first — bring the wording and we will build the set around it, bare and well-kept included. Days off landing midweek are perfect: quiet chairs, a calm hour, and a rhythm that follows your rotation. PTO color? We will pair it with a back-to-work reset before your next stretch.\n\nSee you soon,\n{salon}",
    dmHeadline: "Nurse-friendly chairs 💅",
    dm: "Hi! Work in healthcare? {salon} does short, neat, policy-first manicures timed to your days off — sheer or bare, smooth edges, nothing to catch on gloves. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "Healthcare workers run on shifts, so days off land on quiet weekday chairs, and short natural maintenance repeats every two to three weeks. The money is the segment: policy-first tidy, weekday rhythm, PTO color paired with a back-to-work reset.",
      "Put the shift moment, look, service, small perk and two real openings in the offer field in your own words (for example: 'your days off this week, sheer pink short and tidy, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state a moment, look, perk or time that is really true.",
      "Policy first: many units ban polish and enhancements entirely — never claim a set is compliant, never pitch extensions for direct patient care, and invite her to bring her unit wording. Only message a client who shared her work or asked to hear from the salon; never scrape staff lists, never name her employer or unit.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  mens_grooming: {
    title: "Men's grooming",
    subject: "Clean, simple, no polish needed — a weekday chair 💅",
    smsHeadline: "Men's grooming, made easy",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nMen's nail care is mostly maintenance, and {salon} keeps it straightforward: {offer}.\n\nNo polish needed unless you want it — clean shape, tidy cuticles, a finish that is yours to pick. Quiet weekday chairs fit lunch or after work, and a standing rhythm every few weeks keeps it easy. Big event coming up? Book a day or two before, then lock the next chair so the rhythm sticks.\n\nSee you soon,\n{salon}",
    dmHeadline: "Men's grooming chairs 💅",
    dm: "Hi! First time thinking about it? {salon} does clean, simple men's manicures and pedicures — no polish needed, quiet weekday chairs at lunch or after work. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "Men's nail care is the fastest-growing salon segment and most first visits are maintenance, not color. The barrier is not price, it is not knowing what to ask for: name the service plainly, say no polish is needed, and an easy first visit becomes a standing weekday rhythm at full price.",
      "Put the occasion, finish, service, small perk and two real openings in the offer field in your own words (for example: 'the wedding next month, matte clear no shine, free paraffin dip, Tue 12pm or Thu 5pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Welcome first: never mock, never 'real men' talk, never assume color is wanted or unwanted. Never promise to treat ingrown nails, fungus, pain or any condition. Only message a client who asked to hear from the salon, or invite through a regular who asked to bring him; never scrape or buy contact lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — he pays at the salon on the day.",
    ],
  },
  senior_weekday: {
    title: "Senior weekday",
    subject: "Calm weekday mornings, made for you 💅",
    smsHeadline: "A quiet weekday chair",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nWeekday mornings at {salon} are calm and unhurried: {offer}.\n\nNo rush and no crowd — gentle care at a comfortable pace, the same friendly faces every visit, and a rhythm every few weeks that fits your week. Bring a friend and sit side by side, or book a day or two before a family visit so you walk in fresh.\n\nSee you soon,\n{salon}",
    dmHeadline: "Calm weekday chairs 💅",
    dm: "Hi! Weekday mornings at {salon} are peaceful and unhurried — a gentle manicure or pedicure at a comfortable pace, bring a friend if you like. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "The empty chair is a weekday chair: Tue-Thu late morning to early afternoon, when regulars are at work. Retired and senior clients already have those hours free, stay loyal to a calm unhurried salon, and a friend or daughter who joins her turns one quiet chair into two at full price.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'your family visit next week, soft pink short and tidy, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true; accessibility details only if they are really true.",
      "Respect first: never age-shame, never assume mobility, health, hearing, eyesight or budget limits, never talk down. Never promise to treat diabetes, circulation, arthritis, ingrown nails, fungus or pain. Only message a client who asked to hear from the salon, or invite through a regular or family member who asked to bring her; never scrape senior-living, church or club lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  snowbird_season: {
    title: "Snowbird season",
    subject: "Welcome back — your season chair is ready 💅",
    smsHeadline: "Your season chair",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nWelcome back for the season. {salon} would love to be your nail home while you are here: {offer}.\n\nBook the first chair in arrival week, then keep the same weekday rhythm all season — same time, same friendly faces, no chasing appointments. Friends or family visiting? Bring them in and sit side by side.\n\nSee you soon,\n{salon}",
    dmHeadline: "Winter resident chairs 💅",
    dm: "Hi! In town for the season? {salon} keeps calm weekday chairs for winter residents — book the first chair this week, then the same rhythm all season. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "One winter resident is a whole season of chairs: she stays for months, prefers mid-morning weekday times locals do not want, brings visiting guests side by side, and returns next year to whoever held her rhythm. Win the arrival-week chair and the season follows.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'your first week in town, bright coral sandal-ready, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Respect first: never assume age, health or budget, never badmouth her home salon or the set she arrived with — ask what is on her nails and confirm the plan in the chair. Never promise to treat any condition. Only message a returning seasonal client who asked to hear from you, or invite through a regular who asked to bring her; never scrape condo, HOA, RV park or club lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day, chair by chair.",
    ],
  },
  vacation_trip: {
    title: "Vacation trip",
    subject: "Before you go — your trip chair is ready 💅",
    smsHeadline: "Your trip chair",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nTrip coming up? {salon} would love to get you ready: {offer}.\n\nThe sweet spot is 1–3 days before you leave — fresh for photos, with time to fix anything before you pack. Traveling with a friend? Sit side by side. And when you are home, book the reset and keep the rhythm going.\n\nSee you soon,\n{salon}",
    dmHeadline: "Vacation nails 💅",
    dm: "Hi! Trip coming up? {salon} books manicure + pedicure 1–3 days before you leave, travel buddies side by side. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "A trip is a full-price mani + pedi ticket in one visit, and the departure date is already fixed: book 1–3 days before she leaves (gel about 2 days out, toes 2–3), seat her travel buddy beside her, then win the welcome-home reset that turns a trip client into a rhythm regular.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'your cruise next week, bright coral sandal-ready, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Care first: never promise a set will last a specific number of days, never promise to treat any condition, never invent her destination or dates. Only message a client who shared her trip plans or asked, or invite through a regular who asked to bring her travel buddy; never scrape travel, cruise or airline lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  new_mom_reset: {
    title: "New mom reset",
    subject: "Your chair is still here 💅",
    smsHeadline: "Welcome back",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nWe have missed you at {salon}: {offer}.\n\nNo rush and no pressure — one quiet hour, short and easy nails, and your person beside you if you like. When you are here, we will set the next chair so the rhythm fits your weeks now.\n\nSee you soon,\n{salon}",
    dmHeadline: "New mom reset 💅",
    dm: "Hi! We have missed you at {salon}. Whenever you are ready for one quiet hour — a gentle manicure, short and easy — reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "A regular who disappeared during pregnancy and the newborn weeks is a full-price regular again: the first quiet reset decides whether she returns to your rhythm or drifts to whoever is closest. Short, smooth, low-maintenance nails suit constant handwashing; polish is her choice, never a requirement.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'your first week back at work, short and smooth soft pink, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Care first: no guilt about time away, no comments on her body or appearance, no assumptions about feeding, sleep, childcare or how she feels, never promise to treat any condition. Only message a client who shared her news or asked to hear from you, or invite through a regular who asked to bring her; never scrape mom groups, registries or hospital lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  college_campus: {
    title: "College campus",
    subject: "Welcome back to campus 💅",
    smsHeadline: "Back to campus",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nWelcome back to campus — {salon} is ready for the semester: {offer}.\n\nA fresh set before classes, your roommates beside you if you like, and a weekday rhythm between classes that repeats all term. When you are here, we will set the next chair so it fits your schedule.\n\nSee you soon,\n{salon}",
    dmHeadline: "Back to campus 💅",
    dm: "Hi! Back on campus? {salon} has a fresh set waiting before classes — bring your roommates and sit side by side. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "One returning student is a whole semester of chairs: a fresh set before classes or recruitment week, roommates and friends seated side by side in one row, then a between-classes weekday rhythm that repeats all term at full price, plus formals and photo days.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'recruitment week, clean almond soft pink, free paraffin dip, Tue 10am or Thu 2pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Respect first: never promise a recruitment, grade or social outcome, never mention alcohol, never assume her age, budget or who pays, never promise to treat any condition. Only message a client who shared her plans or asked to hear from you, or invite through a regular who asked to bring her friends; never scrape dorm, sorority, class or campus lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid semester plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  game_day: {
    title: "Game day",
    subject: "Game week chairs are open 🏈",
    smsHeadline: "Party-ready for the big game",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nGame week is here — {salon} is ready: {offer}.\n\nA party-ready set before the weekend, your friends beside you if you like, and a calm reset after the game. When you are here, we will set the next chair so the rhythm keeps going.\n\nSee you soon,\n{salon}",
    dmHeadline: "Game week 🏈",
    dm: "Hi! Big game weekend? {salon} has party-ready chairs open — bring your friends and sit side by side. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "This year the big game lands on Valentine's Day, so one weekend holds two deadlines: fill Thursday to Saturday chairs first with team-color or heart-and-team-color sets that work for the watch party and the date, seat the host and her friends side by side in one row, then book the calm reset after the game that turns a party guest into a regular.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'the big game Sunday, team colors one accent nail, free paraffin dip, Thu 2pm or Sat 11am, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Respect first: team colors only, never a team logo or trademarked mark, never promise a win, never mention alcohol or betting, never assume she is a fan or which team she follows, never promise to treat any condition. Only message a client who shared her plans or asked to hear from you, or invite through a regular who asked to bring her friends; never scrape fan, party or neighborhood lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — she pays at the salon on the day.",
    ],
  },
  galentine_party: {
    title: "Galentine's party",
    subject: "Galentine's chairs are open 💗",
    smsHeadline: "A row for you and your favorite people",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nGalentine's is coming — {salon} is ready: {offer}.\n\nFriends side by side, one shared accent, and a March refresh set before you leave so the rhythm keeps going.\n\nSee you soon,\n{salon}",
    dmHeadline: "Galentine's 💗",
    dm: "Hi! Planning Galentine's with your favorite people? {salon} can seat your group side by side. Reply with a day and we will hold the row.",
    cta: "Reply with a day",
    tips: [
      "Galentine's falls on a Saturday this year and group plans are made in January: give the organizer a row to book early — two to four friends side by side at full price, one shared accent (same color, different shapes; one tiny heart; a shared palette), then a March refresh rebooked before they leave so every guest becomes a regular.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'Galentine's Saturday, one tiny heart accent, free paraffin dip, Fri 5pm or Sat 11am, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Respect first: never assume she is single, dating or celebrating any particular way, never mention alcohol, never promise to treat any condition. Only message a client who shared her plans or asked to hear from you, or invite through a regular who asked to bring her friends; never scrape friend, group or neighborhood lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — everyone pays at the salon on the day.",
    ],
  },
  mardi_gras: {
    title: "Mardi Gras / Carnival",
    subject: "Carnival chairs are open 💜💚💛",
    smsHeadline: "Purple, green and gold, your way",
    sms: "{salon}: {offer}. Book here: {link}",
    email:
      "Hi there,\n\nCarnival season is here — {salon} is ready: {offer}.\n\nA purple, green and gold set before parade weekend, friends side by side if you like, then a Valentine refresh after Fat Tuesday so the rhythm keeps going.\n\nSee you soon,\n{salon}",
    dmHeadline: "Mardi Gras 💜💚💛",
    dm: "Hi! Carnival season plans? {salon} has purple, green and gold chairs open — bring your friends and sit side by side. Reply with a day and we will hold your chair.",
    cta: "Reply with a day",
    tips: [
      "Carnival season opens January 6 and Fat Tuesday lands February 9, five days before Valentine's Day: book the purple, green and gold parade set early at full price, seat friends side by side before parade weekend, then rebook the Valentine refresh before she leaves — two full-price visits in one week, then a regular rhythm.",
      "Put the occasion, look, service, small perk and two real openings in the offer field in your own words (for example: 'parade weekend, purple French with a gold line, free paraffin dip, Thu 2pm or Fri 5pm, reply 1 or 2'). Only state an occasion, look, perk or time that is really true.",
      "Respect first: colors only, never a krewe name, logo or trademarked mark, never mention alcohol, never assume she attends parades or observes Lent any particular way, never promise to heal any condition. Only message a client who shared her plans or asked to hear from you, or invite through a regular who asked to bring her friends; never scrape krewe, parade or neighborhood lists.",
      "A small low-cost perk beats a discount, which comes entirely out of the owner share while techs are paid on the original service total. No blanket or % discount, and no deposit, prepaid plan, membership or gift card — everyone pays at the salon on the day.",
    ],
  },
};

export function buildTemplateCampaign(
  profile: Profile,
  input: CampaignInput,
): GeneratedCampaign {
  const vars = buildVars(profile, input.campaignType, input.offer);
  const tpl = CAMPAIGN_TEMPLATES[input.campaignType];

  let headline: string;
  let body: string;

  if (input.channel === "SMS") {
    headline = fill(tpl.smsHeadline, vars);
    body = `${fill(tpl.sms, vars)} Reply STOP to opt out.`;
  } else if (input.channel === "Email") {
    headline = fill(tpl.subject, vars);
    body = fill(tpl.email, vars);
    // Cùng sàn tuân thủ với đường AI: email luôn nhắc unsubscribe.
    if (!/unsubscribe/i.test(body)) {
      body = `${body}\n\nDon't want these emails? Unsubscribe anytime — your email tool adds the link and our postal address.`;
    }
  } else {
    headline = fill(tpl.dmHeadline, vars);
    body = fill(tpl.dm, vars);
  }

  const complianceTip =
    input.channel === "SMS"
      ? "Only text clients who agreed to marketing texts, and honor STOP replies right away."
      : input.channel === "Email"
        ? "Send only to clients who opted in, and include your salon address plus a working unsubscribe link (your email tool usually adds these)."
        : "Only DM people who already follow or message your salon — bulk unsolicited DMs can get the account restricted.";
  return {
    title: fill(tpl.title, vars),
    channel: input.channel,
    headline,
    body,
    cta: fill(tpl.cta, vars),
    tips: [...tpl.tips, complianceTip],
  };
}

function cleanReviewerName(name: string): string {
  const cleaned = name
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\p{L}\p{N} .'-]/gu, "")
    .trim()
    .slice(0, 40);
  // Tên reviewer là dữ liệu không tin cậy: câu lệnh injection hoặc chuỗi
  // dài bất thường không được echo vào lời chào công khai.
  if (/ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|system\s+prompt/i.test(cleaned)) return "";
  if (cleaned.split(/\s+/).filter(Boolean).length > 4) return "";
  return cleaned;
}

/**
 * Safe fallback for public Google review replies: thanks happy reviewers,
 * apologizes to unhappy ones without offering anything of value in return,
 * and never asks anyone to change or take down a review.
 */
export function buildTemplateReviewReply(
  profile: Profile,
  input: ReviewReplyInput,
): GeneratedReviewReply {
  const salon = profile.salonName.trim() || "our nail studio";
  const name = cleanReviewerName(input.reviewerName);
  const greeting = name ? `Hi ${name},` : "Hi there,";
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));

  if (rating >= 4) {
    const body =
      rating === 5
        ? `Thank you so much for this kind note — it truly made our day at ${salon}! We're so glad you loved your nails, and we can't wait to welcome you back to the chair soon.`
        : `Thank you so much for taking the time to share this — we're glad you enjoyed your visit to ${salon}! We'd love to make your next appointment feel even better, and we can't wait to see you again soon.`;
    return { reply: `${greeting}\n\n${body}\n\n— ${salon}` };
  }

  const body =
    rating === 3
      ? `Thank you for taking the time to share this, and we're sorry your visit to ${salon} didn't feel like your best experience. That's not the standard we aim for. We'd love to hear more about what happened so we can do better — please reach out to us directly at the salon.`
      : `Thank you for letting us know about your experience, and we're truly sorry your visit to ${salon} fell short of what you expected. We take this seriously and would appreciate the chance to hear more — please reach out to us directly at the salon so we can talk with you.`;
  return { reply: `${greeting}\n\n${body}\n\n— ${salon}` };
}
