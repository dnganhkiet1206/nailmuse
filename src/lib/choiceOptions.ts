// "Choose, don't type" option banks for content fields.
//
// Rule (Kiệt, 26/12/2026): users pick instead of typing. Only unique
// identity (salon/client/tech names, email, phone, links, address search,
// pasted data, editing generated copy) stays typed.
//
// Safety rule: the empty option is always first and always the default.
// Empty means the generated copy shows no price, no time and no perk —
// nothing is invented. A price/time/perk only appears when the owner
// explicitly taps that chip, which makes it their own claim.

export interface ChoiceOption {
  value: string;
  label: string;
}

const opt = (value: string, label = value): ChoiceOption => ({ value, label });

const SERVICES = [
  "gel manicure",
  "gel fill",
  "Gel-X set",
  "spa pedicure",
  "French manicure",
  "chrome nails",
];

const DESIGNS = [
  "clean nude",
  "deep red",
  "gold chrome",
  "French tips",
  "cat eye",
  "simple nail art",
];

const PERKS = [
  "a free accent nail on us",
  "a free paraffin dip on us",
  "a free longer massage on us",
  "a free simple nail-art accent on us",
];

const TIME_PAIRS = [
  "Thu 2pm or Sat 11am",
  "Fri 5pm or Sat 11am",
  "Tue 10am or Thu 2pm",
  "today 3pm or tomorrow 10am",
];

const SINGLE_TIMES = [
  "today 3pm",
  "tomorrow 10am",
  "Thu 2pm",
  "Fri 5pm",
  "Sat 11am",
];

const PRICES_FROM = [40, 45, 50, 55, 65].map((n) => `from $${n}`);

const TIMINGS = [
  "this weekend",
  "next weekend",
  "before the holiday",
  "this week",
];

const HOLIDAY_HOURS = [
  "open 10am–5pm on the holiday",
  "open 9am–7pm on the holiday",
  "closed on the holiday",
  "open the day before, closed on the holiday",
];

function bankFor(field: string): { emptyLabel: string; values: string[] } {
  switch (field) {
    case "service":
    case "services":
    case "skills":
    case "upgrade":
      return { emptyLabel: "Any service", values: SERVICES };
    case "design":
    case "look":
      return { emptyLabel: "Seasonal designs", values: DESIGNS };
    case "price":
      return { emptyLabel: "No price shown", values: PRICES_FROM };
    case "pricePerPerson":
      return {
        emptyLabel: "No price shown",
        values: [45, 55, 65, 75].map((n) => `$${n} per person`),
      };
    case "repairPrice":
      return {
        emptyLabel: "No price shown",
        values: [5, 8, 10, 15].map((n) => `$${n} per nail`),
      };
    case "priceDifference":
      return {
        emptyLabel: "No price shown",
        values: [10, 15, 20].map((n) => `$${n} more`),
      };
    case "newPrices":
      return {
        emptyLabel: "No prices shown",
        values: [
          "gel manicure $45, fill $40, pedicure $50",
          "gel manicure $50, fill $45, pedicure $55",
          "gel manicure $40, fill $35, pedicure $45",
        ],
      };
    case "times":
    case "openTimes":
    case "tetTimes":
    case "valentineTimes":
    case "openings":
    case "lastOpenings":
      return { emptyLabel: "Let them reply with a day", values: TIME_PAIRS };
    case "timeA":
    case "timeB":
    case "appointment":
    case "slot":
    case "nextOpening":
      return { emptyLabel: "No time shown", values: SINGLE_TIMES };
    case "perk":
    case "treat":
    case "welcomePerk":
    case "hostPerk":
    case "perks":
      return { emptyLabel: "No perk", values: PERKS };
    case "addOn":
      return {
        emptyLabel: "A small upgrade",
        values: [
          "chrome finish",
          "cat-eye gel",
          "French tips",
          "nail-art accent",
          "paraffin treatment",
          "callus care",
          "longer massage",
          "builder-gel overlay",
        ],
      };
    case "addOnPrice":
      return {
        emptyLabel: "No price shown",
        values: [5, 8, 10, 12, 15, 20].map((n) => `$${n}`),
      };
    case "addOnMinutes":
      return {
        emptyLabel: "No minutes shown",
        values: [
          "about 5 extra minutes",
          "about 10 extra minutes",
          "about 15 extra minutes",
        ],
      };
    case "cadence":
      return {
        emptyLabel: "Her usual rhythm",
        values: ["every 2 weeks", "every 3 weeks", "every 4 weeks", "every 5 weeks"],
      };
    case "partyTiming":
    case "tripTiming":
    case "schoolTiming":
    case "windowText":
      return { emptyLabel: "No timing shown", values: TIMINGS };
    case "holidayHours":
    case "specialHours":
    case "hours":
      return { emptyLabel: "No hours shown", values: HOLIDAY_HOURS };
    case "closedDates":
      return {
        emptyLabel: "No dates shown",
        values: ["closed on the holiday", "closed Dec 25–26", "closed Jan 1"],
      };
    case "reopening":
      return {
        emptyLabel: "No date shown",
        values: ["back the next day at 10am", "back Monday at 10am"],
      };
    case "openingDate":
    case "effectiveDate":
    case "promDate":
    case "ceremonyDate":
      return {
        emptyLabel: "No date shown",
        values: ["this Saturday", "next Saturday", "the first of next month"],
      };
    case "groupSize":
    case "capacity":
      return {
        emptyLabel: "Any group size",
        values: [
          "2 guests",
          "3 guests",
          "4 friends",
          "5 guests",
          "6 guests",
          "up to 8 guests side by side",
        ],
      };
    case "occasion":
      return {
        emptyLabel: "Any occasion",
        values: [
          "bridal party",
          "bachelorette",
          "birthday party",
          "Christmas",
          "Lunar New Year (Tet)",
          "graduation",
        ],
      };
    case "weatherCondition":
      return {
        emptyLabel: "The weather",
        values: [
          "the snow storm",
          "the icy roads",
          "the winter storm warning",
          "the freezing rain",
          "the heavy snow",
        ],
      };
    case "fullPeriod":
      return {
        emptyLabel: "Fully booked (no stretch shown)",
        values: ["today", "this weekend", "through Saturday", "this week"],
      };
    case "holdUntil":
      return {
        emptyLabel: "No hold shown",
        values: [
          "for 15 minutes",
          "for an hour",
          "until tonight",
          "until tomorrow morning",
        ],
      };
    case "awayLength":
      return {
        emptyLabel: "Away (no length shown)",
        values: [
          "for a few days",
          "for a week",
          "for two weeks",
          "for three weeks",
          "for about a month",
        ],
      };
    case "coverPlan":
      return {
        emptyLabel: "No cover plan shown",
        values: [
          "while she is away, a teammate she trusts will look after you",
          "while she is away, our team will look after you — just reply and we will hold your chair",
          "while she is away, we will keep your usual rhythm with the team",
        ],
      };
    case "notesPlan":
      return {
        emptyLabel: "No saved notes shown",
        values: [
          "we have your usual color and shape saved here",
          "your notes and last color are on file, so you never start over",
          "we kept your usual set on file for your next visit",
        ],
      };
    case "fitPlan":
      return {
        emptyLabel: "No fit shown",
        values: [
          "she does the same clean, natural style you love",
          "she is known for detailed nail art",
          "she is gentle and great with sensitive nails",
        ],
      };
    case "movePlan":
      return {
        emptyLabel: "No move timing shown",
        values: [
          "we open at the new place in about three weeks",
          "we open at the new place in about two weeks",
          "we open at the new place next week",
          "this is our last week at the old place",
        ],
      };
    case "distancePlan":
      return {
        emptyLabel: "No distance shown",
        values: [
          "it is in the same plaza, just a few doors down",
          "it is on the same street, about five minutes away",
          "it is about ten minutes away, still close to home",
        ],
      };
    case "parkingPlan":
      return {
        emptyLabel: "No parking shown",
        values: [
          "there is easy parking right out front",
          "parking is in the lot behind the building",
          "come in through the front door facing the street",
        ],
      };
    case "changePlan":
      return {
        emptyLabel: "No change shown",
        values: [
          "we are now open on Sundays",
          "we now stay open later on weekday evenings",
          "we now open earlier on weekday mornings",
          "we will be closed on Mondays",
          "we will close earlier on Saturdays",
          "our weekday hours are shifting a little",
        ],
      };
    case "startPlan":
      return {
        emptyLabel: "No start date shown",
        values: [
          "the new hours start next week",
          "the new hours start this coming Monday",
          "the new hours start at the beginning of next month",
          "the new hours are already in effect",
        ],
      };
    case "bookedPlan":
      return {
        emptyLabel: "No booked-appointment note shown",
        values: [
          "appointments already booked stay exactly as they are",
          "if your booked time is affected, we will message you personally with two new choices",
        ],
      };
    case "specialtyPlan":
      return {
        emptyLabel: "No specialty shown",
        values: [
          "she is wonderful with chrome and cat-eye sets",
          "she does detailed hand-painted nail art",
          "she keeps a natural set looking perfect",
          "she is our Gel-X and extension specialist",
          "she gives a spa pedicure clients rave about",
          "she is gentle, patient and great with first-timers",
        ],
      };
    case "techStartPlan":
      return {
        emptyLabel: "No start shown",
        values: [
          "her book is open starting this week",
          "her book opens this coming Monday",
          "she starts taking clients next week",
          "she is already taking clients now",
        ],
      };
    case "newService":
      return {
        emptyLabel: "No service shown",
        values: [
          "Gel-X extensions",
          "builder gel (structured gel)",
          "a deluxe spa pedicure",
          "hand-painted nail art",
          "chrome and cat-eye finishes",
          "a soak-off and fresh set",
        ],
      };
    case "serviceProblem":
      return {
        emptyLabel: "No match shown",
        values: [
          "it is made for nails that keep breaking",
          "it is for anyone who wants length without the wait",
          "it keeps a natural nail looking strong and clean",
          "it is the slower, pampering version of your usual visit",
          "it is for the set you have been saving photos of",
        ],
      };
    case "serviceLaunch":
      return {
        emptyLabel: "No launch shown",
        values: [
          "it joins the menu this week",
          "regulars can book it starting Monday",
          "it is on the menu now",
          "booking opens next week",
        ],
      };
    case "priceIncludes":
      return {
        emptyLabel: "Nothing claimed",
        values: [
          "it includes shaping, cuticle care and a glossy finish",
          "it includes removal of the old set and nail-art on two nails",
          "it includes a full hour with your tech, never rushed",
          "it includes our fix-it window if a nail lifts early",
        ],
      };
    case "simplerOption":
      return {
        emptyLabel: "No simpler set",
        values: [
          "a shorter, simpler set",
          "a classic manicure instead of extensions",
          "a solid color instead of hand-painted art",
          "a weekday morning chair",
        ],
      };
    case "anniversaryYears":
      return {
        emptyLabel: "No year count shown",
        values: [
          "our first year",
          "two years",
          "three years",
          "five years",
          "ten years",
        ],
      };
    case "anniversaryWindow":
      return {
        emptyLabel: "No dates shown",
        values: [
          "We are celebrating all week",
          "We are celebrating this weekend",
          "Anniversary chairs are open this week",
          "We are celebrating all month",
        ],
      };
    case "retailProduct":
      return {
        emptyLabel: "No product shown",
        values: [
          "a cuticle oil pen",
          "a bottle of cuticle oil",
          "a hand cream",
          "a glass nail file",
          "the polish color you wore today",
          "a take-home care kit with oil, cream and a file",
        ],
      };
    case "retailBenefit":
      return {
        emptyLabel: "No benefit claimed",
        values: [
          "keeps cuticles from looking dry between visits",
          "helps your set look fresh until your next fill",
          "lets you smooth a snag instead of picking at the gel",
          "keeps hands soft after all the hand-washing",
        ],
      };
    case "retailRoutine":
      return {
        emptyLabel: "No routine shown",
        values: [
          "once a day before bed",
          "a drop on each nail, morning and night",
          "keep it in your bag and use it after washing hands",
          "once a day, it takes ten seconds",
        ],
      };
    case "retailPrice":
      return {
        emptyLabel: "No price shown",
        values: ["$10", "$12", "$14", "$15", "$18"].map((n) => `${n} at the desk`),
      };
    case "neighborPartner":
      return {
        emptyLabel: "No partner shown",
        values: [
          "your leasing office",
          "your welcome packet",
          "your closing packet",
          "your front desk",
          "your staff room",
        ],
      };
    case "engagementLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "soft French",
          "milky white",
          "blush pink",
          "pearl chrome",
          "clean nude with a tiny sparkle",
        ],
      };
    case "engagementPhoto":
      return {
        emptyLabel: "No photo moment shown",
        values: [
          "before your engagement photos",
          "before the engagement party",
          "for the ring announcement photos",
          "for dress shopping",
        ],
      };
    case "quinceLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "dress-matched blush with rhinestones",
          "long almond with 3D flowers",
          "soft pink with a gold crown accent",
          "glitter French matched to her dress",
          "pearl chrome with tiny butterflies",
        ],
      };
    case "quinceCourt":
      return {
        emptyLabel: "No court shown",
        values: [
          "her damas and mom",
          "mom, sister and her damas",
          "the whole court",
          "her damas",
        ],
      };
    case "babyShowerLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "soft pastel with a tiny bow accent",
          "milky pink with pearl chrome",
          "gentle French with a small heart accent",
          "soft sage and cream matched to the theme",
          "blush ombre with tiny flowers",
        ],
      };
    case "babyShowerGroup":
      return {
        emptyLabel: "No group shown",
        values: [
          "mom-to-be and her closest friends",
          "mom-to-be, her mom and her sister",
          "the whole shower crew",
          "mom-to-be and her host",
        ],
      };
    case "teamOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "a quarterly team thank-you",
          "a busy-season reset for your team",
          "a milestone celebration with your team",
          "a welcome day for new team members",
          "a wellness afternoon for your team",
        ],
      };
    case "teamGroup":
      return {
        emptyLabel: "No group shown",
        values: [
          "your whole team side by side",
          "a small team of coworkers",
          "your top performers and a coworker each",
          "the office crew together",
        ],
      };
    case "compOccasion":
      return {
        emptyLabel: "No competition shown",
        values: [
          "the next regional competition",
          "nationals week",
          "the first comp of the season",
          "the home showcase",
          "the state championship",
        ],
      };
    case "compGroup":
      return {
        emptyLabel: "No group shown",
        values: [
          "the whole squad and their moms",
          "the dance team and their moms",
          "the cheer team side by side",
          "the team captains and their moms",
        ],
      };
    case "interviewOccasion":
      return {
        emptyLabel: "No career moment shown",
        values: [
          "your interview this week",
          "your final-round interview",
          "your first week at the new job",
          "a big presentation at work",
          "your first day back at work",
        ],
      };
    case "interviewLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "sheer nude, short and polished",
          "soft pink, clean and neat",
          "milky white, short and tidy",
          "clean French, office-ready",
          "deep red, confident and classic",
        ],
      };
    case "healthcareOccasion":
      return {
        emptyLabel: "No shift moment shown",
        values: [
          "your next stretch of shifts",
          "your days off this week",
          "your PTO coming up",
          "Nurses Week",
          "your night-shift stretch",
        ],
      };
    case "healthcareLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "short, bare and neat",
          "sheer pink, short and tidy",
          "clear finish, clean cuticles",
          "milky nude, fingertip length",
          "soft neutral, chip-invisible",
        ],
      };
    case "healthcareService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a natural-nail manicure",
          "a bare-nail tidy and cuticle care",
          "a short sheer manicure",
          "a spa pedicure, color on toes",
          "a gentle soak-off and reset",
        ],
      };
    case "mensOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "the wedding next month",
          "your photos coming up",
          "your first week at the new job",
          "the big game weekend",
          "your vacation coming up",
        ],
      };
    case "mensLook":
      return {
        emptyLabel: "No finish shown",
        values: [
          "clean, short and natural",
          "matte clear, no shine",
          "buffed with a light shine",
          "short and tidy, bare finish",
          "clean shape, healthy-looking cuticles",
        ],
      };
    case "mensService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a men's manicure",
          "a sport pedicure",
          "a manicure and pedicure together",
          "a callus-care pedicure",
          "a quick tidy and cuticle care",
        ],
      };
    case "seniorOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "your family visit next week",
          "your granddaughter's recital",
          "the church social coming up",
          "your birthday week",
          "your trip coming up",
        ],
      };
    case "seniorLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "short, tidy and comfortable",
          "soft pink, short and tidy",
          "classic red, neat and polished",
          "sheer and natural, easy to wear",
          "clean shape, gentle cuticle care",
        ],
      };
    case "seniorService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a gentle manicure",
          "a relaxing spa pedicure",
          "a manicure and pedicure together",
          "a polish change and tidy-up",
          "a paraffin hand treatment",
        ],
      };
    case "snowbirdOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "your first week in town",
          "friends visiting next week",
          "family coming to visit",
          "your club luncheon coming up",
          "heading home soon",
        ],
      };
    case "snowbirdLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "fresh, neat and easy to wear",
          "bright coral, sandal-ready",
          "soft pink, clean and polished",
          "classic red, neat and polished",
          "sheer and natural, easy to wear",
        ],
      };
    case "snowbirdService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a fresh manicure",
          "a relaxing spa pedicure",
          "a manicure and pedicure together",
          "a soak-off and fresh set",
          "a gel manicure that lasts the season",
        ],
      };
    case "vacationOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "your cruise next week",
          "your beach trip coming up",
          "your winter getaway",
          "your trip this weekend",
          "coming home from your trip",
        ],
      };
    case "vacationLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "bright coral, sandal-ready",
          "clean white, goes with everything",
          "soft pink, fresh and polished",
          "ocean blue with one accent nail",
          "sheer and natural, easy to wear",
        ],
      };
    case "vacationService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a manicure and pedicure together",
          "a gel manicure and gel pedicure",
          "a dip manicure and spa pedicure",
          "a relaxing spa pedicure",
          "a fresh gel set for the trip",
        ],
      };
    case "newMomOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "your first week back at work",
          "a quiet weekday morning",
          "your first outing just for you",
          "family photos coming up",
          "whenever you are ready",
        ],
      };
    case "newMomLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "short and smooth, soft pink",
          "short squoval, sheer and natural",
          "clean and neat, no polish needed",
          "soft neutral, easy to keep",
          "a little color, still practical",
        ],
      };
    case "newMomService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a gentle manicure",
          "a manicure and pedicure together",
          "a relaxing spa pedicure",
          "a soak-off and fresh short set",
          "a gel manicure, short and neat",
        ],
      };
    case "collegeOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "recruitment week",
          "the first week of classes",
          "formal coming up",
          "family weekend",
          "the new semester",
        ],
      };
    case "collegeLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "clean almond, soft pink",
          "short squoval, sheer and natural",
          "classic French, neat and polished",
          "soft neutral, easy to keep",
          "a little color, still polished",
        ],
      };
    case "collegeService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a fresh gel manicure",
          "a manicure and pedicure together",
          "a soak-off and fresh set",
          "a dip manicure, neat and durable",
          "a relaxing spa pedicure",
        ],
      };
    case "gameDayOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "the big game Sunday",
          "game weekend",
          "the watch party",
          "Valentine's weekend",
          "the championship game",
        ],
      };
    case "gameDayLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "team colors, one accent nail",
          "hearts in team colors, soft and fun",
          "chrome in your team color",
          "classic French with a team-color tip",
          "black and gold, trophy-night shine",
        ],
      };
    case "gameDayService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a fresh gel manicure",
          "a manicure and pedicure together",
          "a soak-off and fresh set",
          "a dip manicure, neat and durable",
          "a relaxing spa pedicure",
        ],
      };
    case "galentineOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "Galentine's Saturday",
          "Galentine's weekend",
          "your Galentine's get-together",
          "a friends' day out",
          "Galentine's brunch day",
        ],
      };
    case "galentineLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "one tiny heart accent on everyone",
          "the same pink, each in her own shape",
          "a shared palette, each set her own",
          "soft pink chrome with a gold dot",
          "classic French with a red heart tip",
        ],
      };
    case "galentineService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a fresh gel manicure",
          "a manicure and pedicure together",
          "a soak-off and fresh set",
          "a dip manicure, neat and durable",
          "a relaxing spa pedicure",
        ],
      };
    case "mardiGrasOccasion":
      return {
        emptyLabel: "No occasion shown",
        values: [
          "Carnival season",
          "parade weekend",
          "Fat Tuesday",
          "your king cake party",
          "the first parade of the season",
        ],
      };
    case "mardiGrasLook":
      return {
        emptyLabel: "No look shown",
        values: [
          "purple, green and gold skittles",
          "purple French tips with a gold line",
          "emerald cat-eye with a gold accent",
          "deep purple with a gold glitter fade",
          "milky lavender with gold flecks",
        ],
      };
    case "mardiGrasService":
      return {
        emptyLabel: "No service shown",
        values: [
          "a fresh gel manicure",
          "a manicure and pedicure together",
          "a soak-off and fresh set",
          "a dip manicure, neat and durable",
          "a relaxing spa pedicure",
        ],
      };
    case "neighborFindUs":
      return {
        emptyLabel: "No directions shown",
        values: [
          "easy parking right out front",
          "a short walk from the apartments nearby",
          "right by the grocery store",
          "free parking behind the salon",
        ],
      };
    case "reason":
      return {
        emptyLabel: "No reason shown",
        values: [
          "rising product costs",
          "higher supply costs",
          "more time and care in every set",
        ],
      };
    case "newTechStrength":
      return {
        emptyLabel: "No strength shown",
        values: [
          "gentle, loves French",
          "great with Gel-X",
          "detailed nail art",
          "fast, clean fills",
        ],
      };
    case "pay":
      return {
        emptyLabel: "Message us to ask",
        values: [
          "5/5 split, keep 100% tips",
          "6/4 split, keep 100% tips",
          "62/38 split, keep 100% tips",
        ],
      };
    case "schedule":
      return {
        emptyLabel: "Flexible schedule",
        values: ["full-time Tue–Sat", "part-time", "weekends", "Tue–Fri"],
      };
    case "fixWindow":
      return {
        emptyLabel: "No window shown",
        values: ["3 days", "5 days", "7 days", "10 days"],
      };
    case "returnIn":
      return {
        emptyLabel: "No return date shown",
        values: [
          "in about 2 weeks",
          "in about 3 weeks",
          "in about 4 weeks",
          "in about 5 weeks",
        ],
      };
    case "aftercareOil":
      return {
        emptyLabel: "Cuticle oil",
        values: [
          "cuticle oil pen",
          "cuticle oil at our front desk",
          "jojoba cuticle oil",
        ],
      };
    case "waitTime":
      return {
        emptyLabel: "No wait shown",
        values: [
          "about 20 minutes",
          "about 30 minutes",
          "about 45 minutes",
          "about an hour",
        ],
      };
    case "holdFor":
      return {
        emptyLabel: "No hold shown",
        values: ["5 minutes", "10 minutes", "15 minutes"],
      };
    case "gracePeriod":
      return {
        emptyLabel: "No number shown",
        values: ["10 minutes", "15 minutes"],
      };
    case "simplerService":
      return {
        emptyLabel: "A simpler version",
        values: [
          "a clean one-color set",
          "simple art instead of detailed art",
          "gel polish without art today",
          "a shorter pedicure today",
        ],
      };
    case "schoolColors":
      return {
        emptyLabel: "No colors shown",
        values: ["navy and gold", "red and black", "green and gold", "blue and white"],
      };
    default:
      return { emptyLabel: "Skip this", values: [] };
  }
}

/** Extract the "(e.g. …)" example from a placeholder, if present. */
export function exampleFromHint(hint: string): string {
  const match = hint.match(/\(e\.g\.\s*([^)]+)\)/i);
  return match ? match[1].trim() : "";
}

/**
 * Options for one content field. The placeholder's own example becomes the
 * first concrete chip so seasonal tools keep their specific wording
 * (e.g. "tiny ghosts, matte black") without anyone typing it.
 */
export function optionsForChoiceField(field: string, hint = ""): ChoiceOption[] {
  const bank = bankFor(field);
  const example = exampleFromHint(hint);
  const values = [...bank.values];
  if (example && !values.includes(example)) values.unshift(example);
  return [opt("", bank.emptyLabel), ...values.map((v) => opt(v))];
}

/** Short visible label for a field, derived from its old placeholder. */
export function labelForChoiceField(hint: string): string {
  const label = hint
    .replace(/\(e\.g\.[^)]*\)/gi, "")
    .replace(/,?\s*optional\b/gi, "")
    .replace(/\s+—.*$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[,.:]$/, "");
  return label || "Choose";
}

/** Fields that stay typed: unique identity the user alone knows. */
export const IDENTITY_FIELDS = new Set([
  "salon",
  "clientName",
  "friendName",
  "contact",
  "bookingLink",
  "reviewLink",
  "city",
  "location",
  "leavingTech",
  "newTech",
  "techName",
]);

/** Bilingual banks for the signed-in app; values stay English for copy/AI. */
export type LocalizedChoiceKind =
  | "perk"
  | "offer"
  | "campaignNotes"
  | "calendarNotes"
  | "photoNote"
  | "replyNotes"
  | "service"
  | "singleTime"
  | "timePair"
  | "price"
  | "hours"
  | "whenWindow";

const LOCALIZED: Record<
  LocalizedChoiceKind,
  Array<{ value: string; en: string; vi: string }>
> = {
  perk: [
    { value: "", en: "No perk", vi: "Không perk" },
    { value: "a free accent nail on us", en: "Free accent nail", vi: "Tặng accent nail" },
    { value: "a free paraffin dip on us", en: "Free paraffin dip", vi: "Tặng paraffin" },
    { value: "a free longer massage on us", en: "Longer massage", vi: "Massage lâu hơn" },
  ],
  offer: [
    { value: "", en: "No offer", vi: "Không ưu đãi" },
    { value: "Free accent nail with your first set", en: "Free accent nail, first set", vi: "Tặng accent nail set đầu" },
    { value: "Free paraffin dip Tue–Thu before noon", en: "Free paraffin, weekday mornings", vi: "Tặng paraffin sáng ngày thường" },
    { value: "Bring a friend, both get a free accent nail", en: "Bring a friend perk", vi: "Đi cùng bạn, tặng accent" },
  ],
  campaignNotes: [
    { value: "", en: "No extra note", vi: "Không ghi chú" },
    { value: "Fill quiet Tue–Thu chairs", en: "Fill Tue–Thu chairs", vi: "Lấp ghế Tue–Thu" },
    { value: "Bring regulars back this week", en: "Bring regulars back", vi: "Kéo khách quen lại" },
    { value: "Show this week's new designs", en: "New designs this week", vi: "Mẫu mới tuần này" },
    { value: "Weekend chairs first", en: "Weekend chairs", vi: "Ghế cuối tuần" },
  ],
  calendarNotes: [
    { value: "", en: "No extra note", vi: "Không ghi chú" },
    { value: "Push weekday chairs", en: "Weekday chairs", vi: "Đẩy ghế ngày thường" },
    { value: "Seasonal designs", en: "Seasonal designs", vi: "Mẫu theo mùa" },
    { value: "Regulars first pick", en: "Regulars first", vi: "Khách quen chọn trước" },
    { value: "Ask for Google reviews", en: "Google reviews", vi: "Xin review Google" },
  ],
  photoNote: [
    { value: "", en: "Just the photo", vi: "Chỉ dùng ảnh" },
    { value: "almond chrome", en: "Almond chrome", vi: "Hạnh nhân chrome" },
    { value: "French tips", en: "French tips", vi: "French" },
    { value: "Gel-X set", en: "Gel-X set", vi: "Set Gel-X" },
    { value: "spa pedicure", en: "Spa pedicure", vi: "Pedicure spa" },
    { value: "simple nail art", en: "Nail art", vi: "Vẽ móng" },
  ],
  replyNotes: [
    { value: "", en: "No extra note", vi: "Không ghi chú" },
    { value: "Invite her back for a free fix", en: "Invite back, free fix", vi: "Mời lại sửa free" },
    { value: "Thank the tech by name", en: "Thank the tech", vi: "Cảm ơn thợ" },
    { value: "Offer the next quiet weekday chair", en: "Next quiet chair", vi: "Ghế vắng kế tiếp" },
  ],
  service: [
    { value: "", en: "Any service", vi: "Dịch vụ nào cũng được" },
    ...SERVICES.map((s) => ({ value: s, en: s, vi: s })),
  ],
  singleTime: [
    { value: "", en: "No time shown", vi: "Không hiện giờ" },
    ...SINGLE_TIMES.map((s) => ({ value: s, en: s, vi: s })),
  ],
  timePair: [
    { value: "", en: "Let them reply with a day", vi: "Để khách reply chọn ngày" },
    ...TIME_PAIRS.map((s) => ({ value: s, en: s, vi: s })),
  ],
  price: [
    { value: "", en: "No price shown", vi: "Không hiện giá" },
    ...[35, 40, 45, 50, 55, 65, 75].map((n) => ({
      value: `$${n}`,
      en: `$${n}`,
      vi: `$${n}`,
    })),
  ],
  hours: [
    { value: "", en: "No hours shown", vi: "Không hiện giờ" },
    { value: "Mon–Sat 9am–7pm, Sun closed", en: "Mon–Sat 9–7, Sun closed", vi: "T2–T7 9–7, CN đóng" },
    { value: "Mon–Sat 10am–7pm, Sun 11am–5pm", en: "Mon–Sat 10–7, Sun 11–5", vi: "T2–T7 10–7, CN 11–5" },
    { value: "Tue–Sat 9am–6pm, Sun–Mon closed", en: "Tue–Sat 9–6", vi: "T3–T7 9–6" },
    { value: "Open 7 days, 10am–8pm", en: "7 days, 10–8", vi: "7 ngày, 10–8" },
  ],
  whenWindow: [
    { value: "today 2–5pm", en: "Today 2–5pm", vi: "Hôm nay 2–5 giờ" },
    { value: "tomorrow 10am–1pm", en: "Tomorrow 10am–1pm", vi: "Mai 10–1 giờ" },
    { value: "Thu 2–5pm", en: "Thu 2–5pm", vi: "Thứ Năm 2–5 giờ" },
    { value: "Fri 11am–2pm", en: "Fri 11am–2pm", vi: "Thứ Sáu 11–2 giờ" },
    { value: "Sat 11am–2pm", en: "Sat 11am–2pm", vi: "Thứ Bảy 11–2 giờ" },
  ],
};

export function localizedChoiceOptions(
  kind: LocalizedChoiceKind,
  vi: boolean,
): ChoiceOption[] {
  return LOCALIZED[kind].map((o) => ({ value: o.value, label: vi ? o.vi : o.en }));
}
