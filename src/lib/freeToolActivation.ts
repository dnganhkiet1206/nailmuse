/**
 * Free tool -> activation: giữ ngữ cảnh qua signup thay vì thả chủ tiệm
 * vào form trống. Free tool nào cũng hỏi tên tiệm; CTA mang theo
 * `from` (whitelist) + salon để signup điền sẵn và welcome dẫn thẳng
 * tới hành động tiền đầu tiên (January Rescue / rebook), giảm thao tác
 * và tăng activation. Không mang dữ liệu khách, không tracking người.
 */

export const ACTIVATION_SOURCES = [
  "january",
  "slow-day",
  "birthday",
  "referral",
  "win-back",
  "appointment",
  "cancellation",
  "caption",
  "gbp",
  "missed-call",
  "review",
  "valentine",
  "empty-chair",
  "first-visit",
  "price-inquiry",
  "review-request",
  "hiring",
  "price-update",
  "tech-change",
  "bridal-party",
  "holiday-hours",
  "grand-opening",
  "fix-it",
  "tet-valentine",
  "tax-refund",
  "prom",
  "graduation",
  "summer-pedicure",
  "back-to-school",
  "halloween",
  "thanksgiving",
  "christmas",
  "new-year",
  "mothers-day",
  "checkout-rebook",
  "spring-break",
  "fourth-of-july",
  "labor-day",
  "memorial-day",
  "fathers-day",
  "standing-appointment",
  "add-on",
  "aftercare",
  "walk-in",
  "tech-callout",
  "late-arrival",
  "no-show",
  "running-behind",
  "double-booked",
  "weather-closure",
  "fully-booked",
  "tech-vacation",
  "tech-departure",
  "salon-move",
  "hours-change",
  "new-tech",
  "new-service",
  "price-hold",
  "anniversary",
  "retail",
  "new-neighbor",
  "just-engaged",
  "quinceanera",
  "baby-shower",
  "team-appreciation",
  "competition-team",
  "job-interview",
  "nurse-friendly",
  "mens-manicure",
  "senior-weekday",
  "snowbird",
  "vacation",
  "new-mom",
  "college-campus",
  "game-day",
  "galentine",
  "mardi-gras",
] as const;
export type ActivationSource = (typeof ACTIVATION_SOURCES)[number];

export function isActivationSource(value: string | undefined | null): value is ActivationSource {
  return !!value && (ACTIVATION_SOURCES as readonly string[]).includes(value);
}

/** Đích hành động tiền đầu tiên sau welcome, theo free tool đã dùng. */
export const ACTIVATION_NEXT: Record<ActivationSource, string> = {
  january: "/app/rebook?rescue=due",
  "slow-day": "/app/rebook?rescue=due",
  birthday: "/app/campaigns?type=birthday",
  referral: "/app/campaigns?type=referral",
  "win-back": "/app/rebook?rescue=lapsed",
  appointment: "/app/campaigns?type=appointment_confirmation",
  cancellation: "/app/rebook",
  caption: "/app/create",
  gbp: "/app/create",
  "missed-call": "/app/rebook",
  review: "/app/reviews",
  valentine: "/app/campaigns?type=valentine_prebook",
  "empty-chair": "/app/rebook?rescue=due",
  "first-visit": "/app/campaigns?type=first_visit_followup",
  "price-inquiry": "/app/rebook#lead-rescue",
  "review-request": "/app/reviews",
  hiring: "/app/campaigns?type=tech_spotlight",
  "price-update": "/app/campaigns?type=price_increase",
  "tech-change": "/app/campaigns?type=tech_spotlight",
  "bridal-party": "/app/campaigns?type=group_party",
  "holiday-hours": "/app/campaigns?type=hours_update",
  "grand-opening": "/app/rebook",
  "fix-it": "/app/campaigns?type=service_recovery",
  "tet-valentine": "/app/campaigns?type=tet_valentine",
  "tax-refund": "/app/campaigns?type=tax_refund",
  prom: "/app/campaigns?type=prom_prebook",
  graduation: "/app/campaigns?type=graduation_prebook",
  "summer-pedicure": "/app/campaigns?type=summer_pedicure",
  "back-to-school": "/app/campaigns?type=back_to_school",
  halloween: "/app/campaigns?type=halloween_prebook",
  thanksgiving: "/app/campaigns?type=thanksgiving_prebook",
  christmas: "/app/campaigns?type=christmas_prebook",
  "new-year": "/app/campaigns?type=new_year_prebook",
  "mothers-day": "/app/campaigns?type=mothers_day_prebook",
  "checkout-rebook": "/app/rebook#checkout-rebook",
  "spring-break": "/app/campaigns?type=spring_break_prebook",
  "fourth-of-july": "/app/campaigns?type=fourth_of_july_prebook",
  "labor-day": "/app/campaigns?type=labor_day_prebook",
  "memorial-day": "/app/campaigns?type=memorial_day_prebook",
  "fathers-day": "/app/campaigns?type=fathers_day_prebook",
  "standing-appointment": "/app/campaigns?type=standing_appointment",
  "add-on": "/app/campaigns?type=add_on_upsell",
  aftercare: "/app/campaigns?type=aftercare",
  "walk-in": "/app/campaigns?type=walkin_wait",
  "tech-callout": "/app/campaigns?type=tech_callout",
  "late-arrival": "/app/campaigns?type=late_arrival",
  "no-show": "/app/campaigns?type=no_show",
  "running-behind": "/app/campaigns?type=running_behind",
  "double-booked": "/app/campaigns?type=double_booked",
  "weather-closure": "/app/campaigns?type=weather_closure",
  "fully-booked": "/app/campaigns?type=fully_booked",
  "tech-vacation": "/app/campaigns?type=tech_vacation",
  "tech-departure": "/app/campaigns?type=tech_departure",
  "salon-move": "/app/campaigns?type=salon_move",
  "hours-change": "/app/campaigns?type=hours_update",
  "new-tech": "/app/campaigns?type=tech_spotlight",
  "new-service": "/app/campaigns?type=add_on_upsell",
  "price-hold": "/app/campaigns?type=price_increase",
  anniversary: "/app/campaigns?type=salon_anniversary",
  retail: "/app/campaigns?type=retail_take_home",
  "new-neighbor": "/app/campaigns?type=new_neighbor_welcome",
  "just-engaged": "/app/campaigns?type=just_engaged",
  quinceanera: "/app/campaigns?type=quinceanera",
  "baby-shower": "/app/campaigns?type=baby_shower",
  "team-appreciation": "/app/campaigns?type=team_appreciation",
  "competition-team": "/app/campaigns?type=competition_team",
  "job-interview": "/app/campaigns?type=job_interview",
  "nurse-friendly": "/app/campaigns?type=healthcare_nails",
  "mens-manicure": "/app/campaigns?type=mens_grooming",
  "senior-weekday": "/app/campaigns?type=senior_weekday",
  snowbird: "/app/campaigns?type=snowbird_season",
  vacation: "/app/campaigns?type=vacation_trip",
  "new-mom": "/app/campaigns?type=new_mom_reset",
  "college-campus": "/app/campaigns?type=college_campus",
  "game-day": "/app/campaigns?type=game_day",
  galentine: "/app/campaigns?type=galentine_party",
  "mardi-gras": "/app/campaigns?type=mardi_gras",
};

export function activationNextHref(source: string | undefined | null): string | null {
  return isActivationSource(source) ? ACTIVATION_NEXT[source] : null;
}

function cleanParam(value: string, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** CTA signup từ free tool: from + salon (nếu chủ đã gõ). */
export function freeToolSignupHref(source: ActivationSource, salon = ""): string {
  const params = new URLSearchParams({ from: source });
  const name = cleanParam(salon, 60);
  if (name) params.set("salon", name);
  return `/signup?${params.toString()}`;
}

/** Sanitize salon từ query trước khi điền sẵn form (chống XSS/độ dài). */
export function sanitizeSalonParam(value: string | undefined | null): string {
  return cleanParam(value ?? "", 60).replace(/[<>"']/g, "");
}

/** Sau signup luôn qua welcome (onboarding) rồi mới tới đích activation/gói. */
export function postSignupHref(source: string | undefined | null, plan: string | undefined | null): string {
  const params = new URLSearchParams();
  if (isActivationSource(source)) params.set("from", source);
  if (plan === "starter" || plan === "pro") params.set("plan", plan);
  const q = params.toString();
  return q ? `/app/welcome?${q}` : "/app/welcome";
}
