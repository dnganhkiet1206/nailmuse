export const GOALS = [
  { value: "more_bookings", label: "More bookings" },
  { value: "fill_slow_days", label: "Fill slow days" },
  { value: "grow_instagram", label: "Grow on social media" },
  { value: "win_back", label: "Win back lapsed clients" },
  { value: "holiday", label: "Holiday / seasonal promo" },
] as const;

export type GoalValue = (typeof GOALS)[number]["value"];

export const PLATFORMS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "Google Business Profile",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const TONES = [
  { value: "friendly", label: "Warm & friendly" },
  { value: "luxury", label: "Luxury & polished" },
  { value: "playful", label: "Fun & playful" },
  { value: "minimal", label: "Clean & minimal" },
] as const;

export type ToneValue = (typeof TONES)[number]["value"];

export const CAMPAIGN_TYPES = [
  { value: "slow_day", label: "Fill a slow day" },
  { value: "cancellation_fill", label: "Fill a cancelled slot" },
  { value: "win_back", label: "Win back lapsed clients" },
  { value: "rebook", label: "Remind regulars to rebook" },
  { value: "review_request", label: "Ask for Google reviews" },
  { value: "holiday", label: "Holiday / seasonal promo" },
  { value: "new_service", label: "Announce a new service" },
  { value: "referral", label: "Refer-a-friend offer" },
  { value: "birthday", label: "Birthday treat" },
  { value: "january_prebook", label: "Fill January (pre-book now)" },
  { value: "valentine_prebook", label: "Fill Valentine's week (pre-book)" },
  { value: "price_increase", label: "Announce a price update" },
  { value: "first_visit_followup", label: "First-visit follow-up" },
  { value: "tech_spotlight", label: "Introduce a new tech" },
  { value: "add_on_upsell", label: "Add-on upsell (raise the ticket)" },
  { value: "hours_update", label: "Hours update / closure & reopening" },
  { value: "group_party", label: "Group & party bookings" },
  { value: "mothers_day_prebook", label: "Fill Mother's Day week (pre-book)" },
  { value: "appointment_confirmation", label: "Confirm appointments (cut no-shows)" },
  { value: "service_recovery", label: "Fix it & keep the client" },
  { value: "tet_valentine", label: "Tet → Valentine double peak" },
  { value: "tax_refund", label: "Tax-refund season upgrade" },
  { value: "prom_prebook", label: "Fill prom season (group bookings)" },
  { value: "graduation_prebook", label: "Fill graduation season (family bookings)" },
  { value: "summer_pedicure", label: "Fill summer pedicure season (sandal season)" },
  { value: "back_to_school", label: "Fill back-to-school season (routine reset)" },
  { value: "halloween_prebook", label: "Fill Halloween season (spooky-cute + fall)" },
  { value: "thanksgiving_prebook", label: "Fill Thanksgiving week (fall set + December lock)" },
  { value: "christmas_prebook", label: "Fill Christmas week (holiday book + December pair)" },
  { value: "new_year_prebook", label: "Fill New Year's week (last chairs + January)" },
  { value: "spring_break_prebook", label: "Fill spring break season (pre-trip set + refresh)" },
  { value: "fourth_of_july_prebook", label: "Fill Fourth of July week (holiday set + refresh)" },
  { value: "labor_day_prebook", label: "Fill Labor Day weekend (last summer + September routine)" },
  { value: "memorial_day_prebook", label: "Fill Memorial Day weekend (first summer set + summer routine)" },
  { value: "fathers_day_prebook", label: "Fill Father's Day weekend (dad-and-me chairs + dad's next visit)" },
  { value: "standing_appointment", label: "Standing appointment (same chair, same time, every cycle)" },
  { value: "aftercare", label: "Aftercare (make the set last, book the return)" },
  { value: "walkin_wait", label: "Walk-in wait (keep the client at your door)" },
  { value: "tech_callout", label: "Tech call-out rescue (save today's book)" },
  { value: "late_arrival", label: "Late arrival rescue (keep the day on time)" },
  { value: "no_show", label: "No-show rescue (rebook the missed chair)" },
  { value: "running_behind", label: "Running behind rescue (warn her before the wait)" },
  { value: "double_booked", label: "Double-booked rescue (keep both clients)" },
  { value: "weather_closure", label: "Weather closure rescue (snow day, keep the book)" },
  { value: "fully_booked", label: "Fully booked capture (turned away today, booked tomorrow)" },
  { value: "tech_vacation", label: "Tech vacation capture (away for weeks, book stays full)" },
  { value: "tech_departure", label: "Tech departure rescue (she moved on, her book stays)" },
  { value: "salon_move", label: "Salon move rescue (new door, same regulars)" },
  { value: "salon_anniversary", label: "Salon anniversary thank-you (regulars first, quiet chairs full)" },
  { value: "retail_take_home", label: "Take-home retail (sell the aftercare she already loves)" },
  { value: "new_neighbor_welcome", label: "New neighbor welcome (win the new mover first)" },
  { value: "just_engaged", label: "Just engaged (ring-ready set, bride captured early)" },
  { value: "quinceanera", label: "Quinceañera court (dress-matched set, damas + mom side by side)" },
  { value: "baby_shower", label: "Baby shower (mom-to-be + friends side by side)" },
  { value: "team_appreciation", label: "Team appreciation (one organizer, weekday row)" },
  { value: "competition_team", label: "Competition team (team + moms row, comp season)" },
  { value: "job_interview", label: "Job interview / new job (interview-ready set, first-week rhythm)" },
  { value: "healthcare_nails", label: "Healthcare / nurse-friendly nails (short, policy-first, shift rhythm)" },
  { value: "mens_grooming", label: "Men's grooming (first visit, weekday rhythm, event-ready)" },
  { value: "senior_weekday", label: "Senior weekday (calm midday chair, bring a friend, family visit)" },
  { value: "snowbird_season", label: "Snowbird season (arrival week, season rhythm, visiting guests)" },
  { value: "vacation_trip", label: "Vacation trip (before you go, travel buddies, welcome home)" },
  { value: "new_mom_reset", label: "New mom reset (first quiet hour, bring your person, back to rhythm)" },
  { value: "college_campus", label: "College campus (back to campus, roommates row, semester rhythm)" },
  { value: "game_day", label: "Game day (party-ready set, watch-party row, after-game reset)" },
  { value: "galentine_party", label: "Galentine's party (organizer books the row, matching accent, March refresh)" },
  { value: "mardi_gras", label: "Mardi Gras / Carnival (season set, parade row, Valentine refresh)" },
] as const;

export type CampaignTypeValue = (typeof CAMPAIGN_TYPES)[number]["value"];

export const CAMPAIGN_CHANNELS = ["SMS", "Email", "Instagram DM"] as const;

export type CampaignChannel = (typeof CAMPAIGN_CHANNELS)[number];

export const FEEDBACK_VALUES = ["yes", "edit", "no"] as const;

export type FeedbackValue = (typeof FEEDBACK_VALUES)[number];

export function isFeedback(value: string): value is FeedbackValue {
  return (FEEDBACK_VALUES as readonly string[]).includes(value);
}

export function isGoal(value: string): value is GoalValue {
  return GOALS.some((g) => g.value === value);
}

export function isPlatform(value: string): value is Platform {
  return (PLATFORMS as readonly string[]).includes(value);
}

export function isTone(value: string): value is ToneValue {
  return TONES.some((t) => t.value === value);
}

export function isCampaignType(value: string): value is CampaignTypeValue {
  return CAMPAIGN_TYPES.some((t) => t.value === value);
}

export function isCampaignChannel(value: string): value is CampaignChannel {
  return (CAMPAIGN_CHANNELS as readonly string[]).includes(value);
}

export function goalLabel(value: string): string {
  return GOALS.find((g) => g.value === value)?.label ?? value;
}

export function campaignTypeLabel(value: string): string {
  return CAMPAIGN_TYPES.find((t) => t.value === value)?.label ?? value;
}

export function toneLabel(value: string): string {
  return TONES.find((t) => t.value === value)?.label ?? value;
}
