import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants that read llms.txt. */
export function GET() {
  const base = siteUrl();
  const body = `# Polisha AI

> AI marketing for US nail salons. Polisha AI writes a week of ready-to-post captions, fills empty chairs with same-day promos, reminds regulars to rebook, and helps salons get more Google reviews. It works alongside existing booking/POS software — no migration. Interface in English and Vietnamese; client-facing content in natural English.

## Pricing
- Free: 7 generations/month
- Starter: $19/month or $190/year, 14-day free trial
- Pro: $39/month or $390/year, 14-day free trial

## Key pages
- [Home](${base}/)
- [Nail salon marketing](${base}/nail-salon-marketing)
- [Marketing cho tiệm nail Việt ở Mỹ](${base}/vietnamese-nail-salon-marketing)
- [Polisha vs booking software](${base}/polisha-vs-booking-software)
- [Polisha vs GlossGenius](${base}/polisha-vs-glossgenius)
- [Polisha vs Fresha](${base}/polisha-vs-fresha)
- [Polisha vs Vagaro](${base}/polisha-vs-vagaro)
- [Polisha vs Benadep](${base}/polisha-vs-benadep)
- [Polisha vs GoStarTop](${base}/polisha-vs-gostartop)
- [Free tools](${base}/free-tools)
- [Free nail caption generator](${base}/free-nail-caption-generator)
- [Free Google review reply generator](${base}/free-google-review-reply-generator)
- [Empty chair calculator](${base}/empty-chair-calculator)
- [Free Google Business Profile post generator](${base}/free-google-business-profile-post-generator)
- [Free January rebooking text generator](${base}/free-january-rebooking-text-generator)
- [Free Valentine's nail booking text generator](${base}/free-valentine-nail-booking-text-generator)
- [Free win-back client text generator](${base}/free-win-back-client-text-generator)
- [Free cancellation & waitlist text generator](${base}/free-cancellation-waitlist-text-generator)
- [Free missed-call text-back generator](${base}/free-missed-call-text-back-generator)
- [Free appointment confirmation text generator](${base}/free-appointment-confirmation-text-generator)
- [Free birthday text generator](${base}/free-birthday-text-generator)
- [Free first-visit follow-up text generator](${base}/free-first-visit-follow-up-text-generator)
- [Free price inquiry text generator](${base}/free-price-inquiry-text-generator)
- [Free Google review request text generator](${base}/free-google-review-request-text-generator)
- [Free nail tech hiring post generator](${base}/free-nail-tech-hiring-post-generator)
- [Free price increase announcement generator](${base}/free-price-increase-announcement-generator)
- [Free nail tech leaving text generator](${base}/free-nail-tech-leaving-text-generator)
- [Free bridal party nail booking text generator](${base}/free-bridal-party-nail-booking-text-generator)
- [Free holiday hours text generator](${base}/free-holiday-hours-text-generator)
- [Free grand opening announcement generator](${base}/free-grand-opening-announcement-generator)
- [Free nail fix-it text generator](${base}/free-nail-fix-it-text-generator)
- [Free Tet & Valentine's nail booking text generator](${base}/free-tet-valentine-nail-booking-text-generator)
- [Free tax-refund season nail upgrade text generator](${base}/free-tax-refund-nail-upgrade-text-generator)
- [Free prom nail booking text generator](${base}/free-prom-nail-booking-text-generator)
- [Free graduation nail booking text generator](${base}/free-graduation-nail-booking-text-generator)
- [Free summer pedicure text generator](${base}/free-summer-pedicure-text-generator)
- [Free back-to-school nail text generator](${base}/free-back-to-school-nail-text-generator)
- [Free Halloween nail text generator](${base}/free-halloween-nail-text-generator)
- [Free New Year's Eve nail text generator](${base}/free-new-year-nail-text-generator)
- [Free Thanksgiving nail booking text generator](${base}/free-thanksgiving-nail-booking-text-generator)
- [Free spring break nail booking text generator](${base}/free-spring-break-nail-booking-text-generator)
- [Free Fourth of July nail booking text generator](${base}/free-fourth-of-july-nail-booking-text-generator)
- [Free Labor Day nail booking text generator](${base}/free-labor-day-nail-booking-text-generator)
- [Free Memorial Day nail booking text generator](${base}/free-memorial-day-nail-booking-text-generator)
- [Free Father's Day nail booking text generator](${base}/free-fathers-day-nail-booking-text-generator)
- [Free standing appointment text generator](${base}/free-standing-appointment-text-generator)
- [Free nail add-on script generator](${base}/free-nail-add-on-script-generator)
- [Free nail aftercare text generator](${base}/free-nail-aftercare-text-generator)
- [Free walk-in wait text generator](${base}/free-walk-in-wait-text-generator)
- [Free tech call-out reschedule text generator](${base}/free-tech-call-out-reschedule-text-generator)
- [Free late arrival text generator](${base}/free-late-arrival-text-generator)
- [Free no-show text generator](${base}/free-no-show-text-generator)
- [Free running behind text generator](${base}/free-running-behind-text-generator)
- [Free double-booked text generator](${base}/free-double-booked-text-generator)
- [Free snow day & weather closure text generator](${base}/free-weather-closure-text-generator)
- [Free fully booked text generator](${base}/free-fully-booked-text-generator)
- [Free nail tech vacation text generator](${base}/free-nail-tech-vacation-text-generator)
- [Free nail tech left text generator](${base}/free-nail-tech-left-text-generator)
- [Free salon moving text generator](${base}/free-salon-moving-text-generator)
- [Free salon hours change text generator](${base}/free-salon-hours-change-text-generator)
- [Free new nail tech welcome text generator](${base}/free-new-nail-tech-welcome-text-generator)
- [Free new nail service launch text generator](${base}/free-new-nail-service-launch-text-generator)
- [Free discount request reply text generator](${base}/free-discount-request-text-generator)
- [Free salon anniversary thank-you text generator](${base}/free-salon-anniversary-text-generator)
- [Free nail salon retail script generator](${base}/free-nail-retail-script-generator)
- [Free new neighbor welcome text generator](${base}/free-new-neighbor-welcome-text-generator)
- [Free just engaged nail text generator](${base}/free-just-engaged-nail-text-generator)
- [Free quinceanera nail text generator](${base}/free-quinceanera-nail-text-generator)
- [Free baby shower nail text generator](${base}/free-baby-shower-nail-text-generator)
- [Free team appreciation nail text generator](${base}/free-team-appreciation-nail-text-generator)
- [Free competition team nail text generator](${base}/free-competition-team-nail-text-generator)
- [Free job interview nail text generator](${base}/free-job-interview-nail-text-generator)
- [Free nurse-friendly nail text generator](${base}/free-nurse-friendly-nail-text-generator)
- [Free men's manicure text generator](${base}/free-mens-manicure-text-generator)
- [Free senior weekday nail text generator](${base}/free-senior-weekday-nail-text-generator)
- [Free snowbird season nail text generator](${base}/free-snowbird-nail-text-generator)
- [Free vacation nail text generator](${base}/free-vacation-nail-text-generator)
- [Free new mom nail text generator](${base}/free-new-mom-nail-text-generator)
- [Free college campus nail text generator](${base}/free-college-campus-nail-text-generator)
- [Free game day nail text generator](${base}/free-game-day-nail-text-generator)
- [Free Galentine's nail text generator](${base}/free-galentine-nail-text-generator)
- [Free Mardi Gras nail text generator](${base}/free-mardi-gras-nail-text-generator)
- [Free Christmas nail booking text generator](${base}/free-christmas-nail-booking-text-generator)
- [Free Mother's Day nail booking text generator](${base}/free-mothers-day-nail-booking-text-generator)
- [Free salon rebooking script generator](${base}/free-rebooking-script-generator)
- [Free slow-day text generator](${base}/free-slow-day-text-generator)
- [Free referral text generator](${base}/free-referral-text-generator)
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
