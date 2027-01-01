import type { Metadata } from "next";
import Link from "next/link";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Tools for Nail Salon Owners",
  description:
    "Free caption generator, Google review replies, Google Business Profile posts and empty-chair calculator for nail salons. No signup.",
  alternates: { canonical: "/free-tools" },
  openGraph: { title: "Free Tools for Nail Salon Owners", description: "Free caption generator, Google review reply generator and empty-chair cost calculator for nail salons. No signup.", url: "/free-tools", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Tools for Nail Salon Owners", description: "Free caption generator, Google review reply generator and empty-chair cost calculator for nail salons. No signup." },
};

const TOOLS = [
  {
    href: "/free-nail-caption-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Caption generator",
    body: "Fill chairs, showcase sets, remind rebooks — copy-ready captions in seconds.",
  },
  {
    href: "/free-google-review-reply-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Google review replies",
    body: "Calm, professional answers for 1–5 star reviews that protect your name.",
  },
  {
    href: "/free-google-business-profile-post-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Google Business Profile posts",
    body: "Weekly Google Maps posts that fill weekday chairs and welcome new clients.",
  },
  {
    href: "/free-january-rebooking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "January rebooking texts",
    body: "Fill slow January chairs: texts for December clients, overdue regulars and quiet-weekday regulars.",
  },
  {
    href: "/free-valentine-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Valentine's booking texts",
    body: "Fill Valentine's week: first-pick texts for regulars, Galentine's friend bookings and treat-yourself sets.",
  },
  {
    href: "/free-win-back-client-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Win-back client texts",
    body: "Bring lapsed clients back: warm texts matched to how long she has been away, no blanket discount.",
  },
  {
    href: "/free-cancellation-waitlist-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Cancellation & waitlist texts",
    body: "Fill a cancelled chair fast: waitlist texts for the slot that just opened and the last call.",
  },
  {
    href: "/free-missed-call-text-back-generator",
    title: "Missed-call text-backs",
    body: "Save the booking when nobody can answer: text-backs for missed, after-hours and next-morning calls.",
  },
  {
    href: "/free-appointment-confirmation-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Appointment confirmation texts",
    body: "Cut no-shows without deposits: confirm the day before, nudge the morning of, win her back warmly if she misses.",
  },
  {
    href: "/free-birthday-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Birthday texts",
    body: "Book her birthday set: text the week before with a small treat and two real times — plus a warm belated note.",
  },
  {
    href: "/free-slow-day-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Slow-day texts",
    body: "Fill empty Tuesday chairs: a small perk inside the quiet window and two real times — no discount that trains regulars to wait.",
  },
  {
    href: "/free-referral-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Referral texts",
    body: "Turn happy clients into new bookings: ask the day after her visit, thank both sides, track by name — no ad spend.",
  },
  {
    href: "/free-first-visit-follow-up-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "First-visit follow-up texts",
    body: "Turn a first visit into a regular: thank her tomorrow, invite her back when her cycle is due, say a warm hello if she goes quiet.",
  },
  {
    href: "/free-price-inquiry-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Price inquiry texts",
    body: "Turn 'how much?' into a booking: answer fast with your price and two real times, nudge once, say one warm last hello.",
  },
  {
    href: "/free-google-review-request-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Google review request texts",
    body: "Ask every client for an honest Google review a few hours after her visit — same-day ask, longtime regulars, one gentle reminder. No incentives, no gating.",
  },
  {
    href: "/free-nail-tech-hiring-post-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Nail tech hiring posts",
    body: "Fill the empty chair: one form becomes a Vietnamese Facebook-group post, a full job-board post and a short Instagram version — real pay numbers up front.",
  },
  {
    href: "/free-price-increase-announcement-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Price increase announcements",
    body: "Raise prices without losing regulars: heads-up text for regulars first, public post/sign, calm pushback reply — your date, your prices, booked visits honored.",
  },
  {
    href: "/free-nail-tech-leaving-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "When a nail tech leaves",
    body: "Keep her regulars: warm hand-off text, introduce the tech taking over by name, two real openings, one gentle follow-up — never a bad word.",
  },
  {
    href: "/free-bridal-party-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Bridal & group party bookings",
    body: "Win the biggest block on the calendar: fast, complete reply to party inquiries, invite post, week-of headcount confirmation — your capacity, your per-person price.",
  },
  {
    href: "/free-holiday-hours-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Holiday hours & closures",
    body: "Book both sides of the holiday: exact closed dates + last real openings, a closed-day reply that still captures bookings, and the reopening text. Christmas, New Year, Lunar New Year (Tet).",
  },
  {
    href: "/free-grand-opening-announcement-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Grand opening announcements",
    body: "Fill the first month before the doors open: coming soon collects a neighbor list, bookings open gives them first pick, opening week shows the finished space — your date, address and perk.",
  },
  {
    href: "/free-nail-fix-it-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Nail fix-it & service recovery",
    body: "She just sent a photo of a chipped or lifted nail: a calm free-fix reply inside your guarantee window, a kind repair price after it, and a post that publishes your policy before complaints go public.",
  },
  {
    href: "/free-tet-valentine-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Tet → Valentine's double peak",
    body: "Two February deadlines a week apart: lucky red-and-gold Tet set for regulars first, then a short Valentine color-change refresh — both visits booked in one reply, paid at the salon.",
  },
  {
    href: "/free-tax-refund-nail-upgrade-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Tax-refund season upgrade",
    body: "Late February into March, refunds land and clients upgrade: full set instead of a fill, deluxe pedicure, two chairs with a friend — raise the ticket, no discount, paid at the salon.",
  },
  {
    href: "/free-prom-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Prom season booking",
    body: "Prom weekends compress into a few Fridays and Saturdays: open bookings in March, match the set to a dress photo, seat friend groups side by side, confirm the headcount — no deposit, paid at the salon.",
  },
  {
    href: "/free-graduation-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Graduation season booking",
    body: "Ceremony dates are fixed and Saturdays go first: school-color sets one to three days ahead, mom or sister in the chair beside the graduate, confirm chairs ceremony week — no deposit, paid at the salon.",
  },
  {
    href: "/free-summer-pedicure-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Summer pedicure / sandal season",
    body: "Sandal weather plus vacation deadlines make pedicures the summer peak, rebooking every two to four weeks: text regulars first pick of two real times, book the pre-vacation pedicure and post-trip refresh together — no deposit, paid at the salon.",
  },
  {
    href: "/free-back-to-school-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Back-to-school routine reset",
    body: "Late August goes quiet while families reset for school: practical sets, after-school and teacher weekday times, mom-and-student chairs side by side, September routine locked in one reply — no student discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-halloween-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Halloween / fall nails",
    body: "October is the most shareable nail month: a design-vote post (spooky-cute vs fall neutral), regulars first pick of party-weekend times, after-Halloween refresh into November locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-new-year-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "New Year's Eve nails",
    body: "January is won in the last week of December: a design-vote post (sparkle vs clean neutral), regulars first pick of the last chairs of the year, January refresh locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-thanksgiving-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Thanksgiving nails",
    body: "The days before Thanksgiving fill first: a design-vote post (cranberry vs clean nude with gold), regulars first pick before travel and family photos, December holiday chair locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-spring-break-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Spring break nails",
    body: "Spring break is the first pedicure wave after winter: a design-vote post (pastel vs clean spring neutral), regulars first pick in the last days before the trip, after-trip refresh locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-fourth-of-july-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Fourth of July nails",
    body: "July is the holiday and vacation peak: a design-vote post (red, white and blue vs clean summer neutral), regulars first pick with your holiday hours stated plainly, mid-July refresh locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-labor-day-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Labor Day nails",
    body: "Labor Day weekend is the last summer weekend and the hinge into fall: a design-vote post (last bright summer vs first fall color), regulars first pick with your holiday hours stated plainly, September routine locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-memorial-day-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Memorial Day nails",
    body: "Memorial Day weekend opens summer: a design-vote post (first bright summer set and sandal-ready pedicure vs clean neutral), regulars first pick with your holiday hours stated plainly, June/summer routine locked in one reply — respectful tone, no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-fathers-day-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Father's Day nails",
    body: "Father's Day is bought by wives and daughters who already sit in your chairs: a dad-and-me post (two chairs side by side vs dad solo first pedicure), regulars first pick of the weekend, dad's next visit locked in one reply — no gift card, no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-standing-appointment-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Standing appointment",
    body: "Turn regulars who rebook one visit at a time into a standing chair: same day and time on her usual rhythm, reminder before every visit, move or skip with one reply — no prepaid plan, no membership, no % discount, paid at the salon each visit.",
  },
  {
    href: "/free-nail-add-on-script-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Add-on script at the chair",
    body: "Raise the ticket without raising prices: one calm question mid-service, two add-on options with price and minutes said out loud, an easy no — plus the pre-visit text and menu post. No % discount, paid at the salon.",
  },
  {
    href: "/free-nail-aftercare-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Nail aftercare texts",
    body: "Send aftercare in writing the same day: oil every day, gloves for wet work, never peel, your free-fix window with a photo first, and the return date that books the next visit — text today, counter card, gentle check-in.",
  },
  {
    href: "/free-walk-in-wait-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Walk-in wait texts",
    body: "The walk-in at your counter already chose you: quote the wait honestly, take her number for one text, and text her the moment a chair opens — or book tomorrow in the same thread instead of sending her to the next salon. No deposit, paid at the salon.",
  },
  {
    href: "/free-tech-call-out-reschedule-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Tech call-out rescue texts",
    body: "A tech calls out and her whole book needs moving: one text per client with two real choices — another tech today or her tech's next opening, reply 1 or 2 — apologise once, never share why she is out, never move anyone without their reply.",
  },
  {
    href: "/free-late-arrival-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Late arrival rescue texts",
    body: "One late client pushes every chair after her: one warm grace-period line in the confirmation, two real choices when she's running late — simpler set today or a new time, reply 1 or 2 — and a no-lecture plan at the chair. No late fee, paid at the salon.",
  },
  {
    href: "/free-no-show-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "No-show rescue texts",
    body: "She never showed and the chair sat empty: one warm same-day text — check she is okay, two real times, reply 1 or 2 — one gentle follow-up, then stop. A second no-show gets a kind boundary, never a fee.",
  },
  {
    href: "/free-running-behind-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Running behind rescue texts",
    body: "The set before her ran long: one early heads-up with a concrete new arrival time, so she spends those minutes anywhere but your lobby. Past 30 minutes, a real choice — come later or move, reply 1 or 2.",
  },
  {
    href: "/free-double-booked-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Double-booked rescue texts",
    body: "Two clients, one chair: own the mistake in one sentence — never blame the other client — then two real choices, keep today with another tech or first pick of a priority time, reply 1 or 2. Keep both clients.",
  },
  {
    href: "/free-weather-closure-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Snow day & weather closure texts",
    body: "One storm puts a whole day of chairs at risk: heads-up tonight, one clear call in the morning, safety first — and two real makeup times in the same text, reply 1 or 2, storm clients first. A moved day, not a lost week.",
  },
  {
    href: "/free-fully-booked-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Fully booked capture texts",
    body: "A vague “sorry, we’re full” sends her to the next salon on Google. Thank her, name the full stretch, give two real next openings — reply 1 or 2 — hold her pick, and book the sure thing now. Full today, booked tomorrow.",
  },
  {
    href: "/free-nail-tech-vacation-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Tech vacation capture texts",
    body: "A long trip home puts every regular’s fill cycle inside the gap. Tell them early, give two real choices — before she goes or her first week back — name the cover tech she trusts, and she returns to a full book.",
  },
  {
    href: "/free-nail-tech-left-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Tech departure rescue texts",
    body: "When a tech quits, her regulars follow the person who remembered their color and shape — unless you reach them first. Honest news in 48 hours, one new tech by name, her notes saved here, two real times — reply 1 or 2. Her book stays.",
  },
  {
    href: "/free-salon-moving-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Salon move rescue texts",
    body: "Moving the salon? Regulars who find a locked door book next door. A calm heads-up weeks ahead, last days at the old spot, first chairs at the new home — address, parking, two real times, reply 1 or 2. New door, same regulars.",
  },
  {
    href: "/free-salon-hours-change-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Hours change rescue texts",
    body: "Resetting hours for the new year? New hours sit empty until regulars hear, and a cut day silently deletes a regular's usual slot. What changed, when it starts, booked appointments protected, two real times — reply 1 or 2. New hours, same regulars.",
  },
  {
    href: "/free-new-nail-tech-welcome-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "New tech welcome texts",
    body: "Just hired? Her first two weeks decide her book — an empty chair is hours you pay for. Name her, what she does best, when her book opens, a small perk instead of a discount, two real openings — reply 1 or 2. Regulars hear first.",
  },
  {
    href: "/free-new-nail-service-launch-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "New service launch texts",
    body: "Adding Gel-X, builder gel or a deluxe pedicure? One Instagram post gets a trickle. Regulars hear first, matched to the client it fits, a small perk instead of an intro discount, two real openings — reply 1 or 2. New menu, regulars first.",
  },
  {
    href: "/free-discount-request-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Discount request replies",
    body: "Client asking for money off, or saying it is cheaper elsewhere? Every discount dollar comes out of the owner's share. Same price for everyone, what is included, a simpler set instead, two real openings — reply 1 or 2. Hold your price, keep the client.",
  },
  {
    href: "/free-salon-anniversary-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Salon anniversary thank-you texts",
    body: "Your anniversary is the one honest reason to message every client you have ever served. Regulars first, quiet clients next, public last — a small thank-you perk in quiet weekday chairs, never a blanket discount. Two real openings, reply 1 or 2.",
  },
  {
    href: "/free-nail-retail-script-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Take-home retail scripts",
    body: "The shelf by the desk is margin without chair time. One product she already felt in the chair — cuticle oil first — a routine she can keep, and a refill text before the bottle runs dry. No bundle discount, no pressure.",
  },
  {
    href: "/free-new-neighbor-welcome-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "New neighbor welcome texts",
    body: "Someone just moved in nearby and has no nail salon yet — she chooses in the first few weeks, then sticks for years. The leasing-office pitch, the welcome card, and the gentle follow-up. A small perk, never a blanket discount.",
  },
  {
    href: "/free-just-engaged-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Just engaged nail texts",
    body: "December is proposal month and her ring is about to be in a hundred close-up photos. The congrats text, the engagement-photo set, and the planning rhythm that keep her until the bridal party chairs. A small perk, never a blanket discount.",
  },
  {
    href: "/free-quinceanera-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Quinceañera court nail texts",
    body: "One morning can fill a row: her dress-matched set, damas and mom side by side, booked weeks ahead in planning season. The planning invite, court booking and celebration-week text. A small perk, never a blanket discount.",
  },
  {
    href: "/free-baby-shower-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Baby shower nail texts",
    body: "A host books a row of chairs around one mom-to-be, year-round: soft set matched to the theme, friends side by side, booked a week or two ahead. The host invite, group booking and shower-week text. A small perk, never a blanket discount.",
  },
  {
    href: "/free-team-appreciation-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Team appreciation nail texts",
    body: "One organizer books your quiet weekday row: coworkers side by side, a short set menu, planned weeks out and repeated quarterly. The organizer pitch, group booking and thank-you text. A small perk, never a blanket discount.",
  },
  {
    href: "/free-competition-team-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Competition team nail texts",
    body: "Comp season peaks January–March when chairs sit quiet: one team mom books the team and their moms side by side, short stage-ready sets in team colors, repeated every comp. The pitch, group booking and thank-you text. A small perk, never a blanket discount.",
  },
  {
    href: "/free-job-interview-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Job interview / new job nail texts",
    body: "January is peak job-search season when chairs sit quiet: interview set booked a day or two ahead, final-round refresh, then the first week at the new job becomes her usual rhythm. A small perk, never a blanket discount.",
  },
  {
    href: "/free-nurse-friendly-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Nurse-friendly / healthcare nail texts",
    body: "Healthcare workers run on shifts and strict nail rules: a policy-first short manicure, quiet weekday chairs on days off, PTO color with a back-to-work reset. A small perk, never a blanket discount.",
  },
  {
    href: "/free-mens-manicure-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Men's manicure / grooming texts",
    body: "Men's nail care is the fastest-growing salon segment: an easy no-polish-needed first visit, quiet weekday chairs at lunch or after work, event-ready grooming that becomes a standing rhythm. A small perk, never a blanket discount.",
  },
  {
    href: "/free-senior-weekday-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Senior weekday nail texts",
    body: "The empty chair is a weekday chair: retired and senior clients already have midday free. Calm unhurried care, bring-a-friend chairs side by side, a fresh set before family visits — a loyal rhythm at full price, never a blanket discount.",
  },
  {
    href: "/free-snowbird-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Snowbird season nail texts",
    body: "One winter resident is a whole season of chairs: win the arrival-week chair, book the same weekday rhythm all season, seat visiting guests side by side — full price, never a blanket discount.",
  },
  {
    href: "/free-vacation-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Vacation trip nail texts",
    body: "A trip is a full-price mani + pedi ticket: book 1–3 days before departure, seat travel buddies side by side, win the welcome-home reset — full price, never a blanket discount.",
  },
  {
    href: "/free-new-mom-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "New mom reset nail texts",
    body: "A regular who disappeared for the baby is a full-price regular again: one quiet reset hour, her person side by side, a rhythm that fits — full price, never a blanket discount.",
  },
  {
    href: "/free-college-campus-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "College campus nail texts",
    body: "Students are back for the semester: a fresh set before classes, roommates side by side in one row, a weekday rhythm between classes — full price, never a blanket discount.",
  },
  {
    href: "/free-game-day-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Game day nail texts",
    body: "The big game lands on Valentine's Day: party-ready team-color sets, watch-party friends side by side, a calm reset after — full price, never a blanket discount.",
  },
  {
    href: "/free-galentine-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Galentine's nail texts",
    body: "Galentine's falls on a Saturday: the organizer books a row of friends side by side, one shared accent, a March refresh after — full price, never a blanket discount.",
  },
  {
    href: "/free-mardi-gras-nail-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Mardi Gras nail texts",
    body: "Carnival opens January 6, Fat Tuesday is February 9: purple, green and gold sets, parade-weekend rows side by side, a Valentine refresh after — full price, never a blanket discount.",
  },
  {
    href: "/free-christmas-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Christmas nails",
    body: "December is won in November: open the holiday book with a design vote (classic red vs clean winter neutral), regulars first pick of Christmas-week chairs, early-December refresh plus Christmas set locked in one reply — no % discount, no deposit, paid at the salon.",
  },
  {
    href: "/free-mothers-day-nail-booking-text-generator",
    kind: "Ready-made templates · Mẫu sẵn xoay vòng",
    title: "Mother's Day mom-and-me booking",
    body: "Mother's Day week fills first and the money booking is two chairs side by side: start three weeks ahead, regulars get first pick, small perk instead of a discount — no gift card, paid at the salon.",
  },
  {
    href: "/free-rebooking-script-generator",
    kind: "Ready-made scripts · Kịch bản nói sẵn",
    title: "Checkout rebooking scripts",
    body: "The next visit is easiest to book before she leaves: name the refresh timing by service cycle, offer two real choices, and turn “I'll call later” into one consented reminder — no discount, no deposit.",
  },
  {
    href: "/empty-chair-calculator",
    kind: "Calculator · Máy tính",
    title: "Empty chair calculator",
    body: "See what slow days really cost your salon every month.",
  },
];

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tools · no signup</p>
      <h1 className="page-title mt-3">Free tools for nail salon owners</h1>
      <p className="mt-4 text-muted">
        Built by Polisha AI for busy owners. Use them free, share them with a
        salon friend, and when you want the whole week written for you, start a
        14-day free trial.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8 grid gap-4">
        {TOOLS.map((tool) => (
          <Link key={tool.href} href={tool.href}
            className="card block p-6 transition hover:border-rose active:scale-[0.99]">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{tool.kind}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{tool.title}</h2>
            <p className="mt-1 text-sm text-muted">{tool.body}</p>
            <p className="mt-3 text-sm font-bold text-rose-dark">Open free tool →</p>
          </Link>
        ))}
      </div>
      <Link href="/signup" className="btn-primary min-h-14 mt-8 w-full text-base sm:w-auto">
        Start 14-day free trial
      </Link>
    </main>
  );
}
