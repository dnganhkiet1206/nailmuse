import assert from "node:assert/strict";
import { test } from "node:test";
import { CAMPAIGN_TYPES, isCampaignType } from "../src/lib/options.ts";
import { buildTemplateCampaign } from "../src/lib/templates.ts";

const NEW_TYPES = [
  "price_increase",
  "first_visit_followup",
  "tech_spotlight",
  "add_on_upsell",
  "hours_update",
  "group_party",
  "mothers_day_prebook",
  "appointment_confirmation",
  "service_recovery",
  "tet_valentine",
  "tax_refund",
  "prom_prebook",
  "graduation_prebook",
  "summer_pedicure",
  "back_to_school",
  "halloween_prebook",
  "thanksgiving_prebook",
  "christmas_prebook",
  "new_year_prebook",
  "spring_break_prebook",
  "fourth_of_july_prebook",
  "labor_day_prebook",
  "memorial_day_prebook",
  "fathers_day_prebook",
  "standing_appointment",
  "aftercare",
  "walkin_wait",
  "tech_callout",
  "late_arrival",
  "no_show",
  "running_behind",
  "double_booked",
  "weather_closure",
  "fully_booked",
  "tech_vacation",
  "tech_departure",
  "salon_move",
  "salon_anniversary",
  "retail_take_home",
  "new_neighbor_welcome",
  "just_engaged",
  "quinceanera",
  "baby_shower",
  "team_appreciation",
  "competition_team",
  "job_interview",
  "healthcare_nails",
  "mens_grooming",
  "senior_weekday",
  "snowbird_season",
  "vacation_trip",
  "new_mom_reset",
  "college_campus",
  "game_day",
  "galentine_party",
  "mardi_gras",
] as const;

const profile = {
  salonName: "Luxe Nails",
  city: "Austin, TX",
  services: "gel fill",
  offer: "",
  bookingLink: "https://book.example.com/luxe",
  specialties: "chrome",
} as never;

test("five money campaigns are registered and build on every channel", () => {
  for (const type of NEW_TYPES) {
    assert.ok(isCampaignType(type), type);
    assert.ok(CAMPAIGN_TYPES.some((t) => t.value === type), type);
    for (const channel of ["SMS", "Email", "Instagram DM"] as const) {
      const out = buildTemplateCampaign(profile, {
        campaignType: type,
        channel,
        offer: "",
      } as never);
      assert.ok(out.headline.length > 0, `${type}/${channel}`);
      assert.ok(out.body.includes("Luxe Nails"), out.body);
      assert.ok(!/undefined|NaN|\{salon\}|\{offer\}|\{link\}/.test(out.body), out.body);
      assert.ok(out.tips.length >= 4, `${type} tips`);
      if (channel === "SMS") assert.ok(out.body.endsWith("Reply STOP to opt out."), out.body);
    }
  }
});

test("owner-written specifics pass through verbatim", () => {
  const out = buildTemplateCampaign(profile, {
    campaignType: "price_increase",
    channel: "Email",
    offer: "gel fills move to $55 starting Feb 1",
  } as never);
  assert.ok(out.body.includes("gel fills move to $55 starting Feb 1"), out.body);
});
