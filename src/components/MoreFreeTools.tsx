import Link from "next/link";

const TOOLS = [
  { href: "/free-nail-caption-generator", label: "Free caption generator" },
  { href: "/free-google-review-reply-generator", label: "Free review replies" },
  { href: "/empty-chair-calculator", label: "Empty chair calculator" },
  { href: "/free-google-business-profile-post-generator", label: "Free Google posts" },
  { href: "/free-january-rebooking-text-generator", label: "Free January rebooking texts" },
  { href: "/free-valentine-nail-booking-text-generator", label: "Free Valentine's booking texts" },
  { href: "/free-win-back-client-text-generator", label: "Free win-back client texts" },
  { href: "/free-cancellation-waitlist-text-generator", label: "Free cancellation waitlist texts" },
  { href: "/free-missed-call-text-back-generator", label: "Free missed-call text-backs" },
  { href: "/free-appointment-confirmation-text-generator", label: "Free appointment confirmations" },
  { href: "/free-birthday-text-generator", label: "Free birthday texts" },
  { href: "/free-slow-day-text-generator", label: "Free slow-day texts" },
  { href: "/free-referral-text-generator", label: "Free referral texts" },
  { href: "/free-first-visit-follow-up-text-generator", label: "Free first-visit follow-ups" },
  { href: "/free-price-inquiry-text-generator", label: "Free price inquiry texts" },
  { href: "/free-google-review-request-text-generator", label: "Free Google review request texts" },
  { href: "/free-nail-tech-hiring-post-generator", label: "Free nail tech hiring posts" },
  { href: "/free-price-increase-announcement-generator", label: "Free price increase announcements" },
  { href: "/free-nail-tech-leaving-text-generator", label: "Free nail tech leaving texts" },
  { href: "/free-bridal-party-nail-booking-text-generator", label: "Free bridal party booking texts" },
  { href: "/free-holiday-hours-text-generator", label: "Free holiday hours texts" },
  { href: "/free-grand-opening-announcement-generator", label: "Free grand opening announcements" },
  { href: "/free-nail-fix-it-text-generator", label: "Free nail fix-it texts" },
  { href: "/free-tet-valentine-nail-booking-text-generator", label: "Free Tet & Valentine's booking texts" },
  { href: "/free-tax-refund-nail-upgrade-text-generator", label: "Free tax-refund upgrade texts" },
  { href: "/free-prom-nail-booking-text-generator", label: "Free prom booking texts" },
  { href: "/free-graduation-nail-booking-text-generator", label: "Free graduation booking texts" },
  { href: "/free-summer-pedicure-text-generator", label: "Free summer pedicure texts" },
  { href: "/free-back-to-school-nail-text-generator", label: "Free back-to-school nail texts" },
  { href: "/free-halloween-nail-text-generator", label: "Free Halloween nail texts" },
  { href: "/free-new-year-nail-text-generator", label: "Free New Year's Eve nail texts" },
  { href: "/free-thanksgiving-nail-booking-text-generator", label: "Free Thanksgiving nail booking texts" },
  { href: "/free-spring-break-nail-booking-text-generator", label: "Free spring break nail booking texts" },
  { href: "/free-fourth-of-july-nail-booking-text-generator", label: "Free Fourth of July nail booking texts" },
  { href: "/free-labor-day-nail-booking-text-generator", label: "Free Labor Day nail booking texts" },
  { href: "/free-memorial-day-nail-booking-text-generator", label: "Free Memorial Day nail booking texts" },
  { href: "/free-fathers-day-nail-booking-text-generator", label: "Free Father's Day nail booking texts" },
  { href: "/free-standing-appointment-text-generator", label: "Free standing appointment texts" },
  { href: "/free-nail-add-on-script-generator", label: "Free nail add-on scripts" },
  { href: "/free-nail-aftercare-text-generator", label: "Free nail aftercare texts" },
  { href: "/free-walk-in-wait-text-generator", label: "Free walk-in wait texts" },
  { href: "/free-tech-call-out-reschedule-text-generator", label: "Free tech call-out rescue texts" },
  { href: "/free-late-arrival-text-generator", label: "Free late arrival rescue texts" },
  { href: "/free-no-show-text-generator", label: "Free no-show rescue texts" },
  { href: "/free-running-behind-text-generator", label: "Free running behind rescue texts" },
  { href: "/free-double-booked-text-generator", label: "Free double-booked rescue texts" },
  { href: "/free-weather-closure-text-generator", label: "Free snow day closure texts" },
  { href: "/free-fully-booked-text-generator", label: "Free fully booked capture texts" },
  { href: "/free-nail-tech-vacation-text-generator", label: "Free nail tech vacation texts" },
  { href: "/free-nail-tech-left-text-generator", label: "Free nail tech left texts" },
  { href: "/free-salon-moving-text-generator", label: "Free salon moving texts" },
  { href: "/free-salon-hours-change-text-generator", label: "Free salon hours change texts" },
  { href: "/free-new-nail-tech-welcome-text-generator", label: "Free new nail tech welcome texts" },
  { href: "/free-new-nail-service-launch-text-generator", label: "Free new nail service launch texts" },
  { href: "/free-discount-request-text-generator", label: "Free discount request replies" },
  { href: "/free-salon-anniversary-text-generator", label: "Free salon anniversary texts" },
  { href: "/free-nail-retail-script-generator", label: "Free nail retail scripts" },
  { href: "/free-new-neighbor-welcome-text-generator", label: "Free new neighbor welcome texts" },
  { href: "/free-just-engaged-nail-text-generator", label: "Free just engaged nail texts" },
  { href: "/free-quinceanera-nail-text-generator", label: "Free quinceañera nail texts" },
  { href: "/free-baby-shower-nail-text-generator", label: "Free baby shower nail texts" },
  { href: "/free-team-appreciation-nail-text-generator", label: "Free team appreciation nail texts" },
  { href: "/free-competition-team-nail-text-generator", label: "Free competition team nail texts" },
  { href: "/free-job-interview-nail-text-generator", label: "Free job interview nail texts" },
  { href: "/free-nurse-friendly-nail-text-generator", label: "Free nurse-friendly nail texts" },
  { href: "/free-mens-manicure-text-generator", label: "Free men's manicure texts" },
  { href: "/free-senior-weekday-nail-text-generator", label: "Free senior weekday nail texts" },
  { href: "/free-snowbird-nail-text-generator", label: "Free snowbird season nail texts" },
  { href: "/free-vacation-nail-text-generator", label: "Free vacation nail texts" },
  { href: "/free-new-mom-nail-text-generator", label: "Free new mom nail texts" },
  { href: "/free-college-campus-nail-text-generator", label: "Free college campus nail texts" },
  { href: "/free-game-day-nail-text-generator", label: "Free game day nail texts" },
  { href: "/free-galentine-nail-text-generator", label: "Free Galentine's nail texts" },
  { href: "/free-mardi-gras-nail-text-generator", label: "Free Mardi Gras nail texts" },
  { href: "/free-christmas-nail-booking-text-generator", label: "Free Christmas nail booking texts" },
  { href: "/free-mothers-day-nail-booking-text-generator", label: "Free Mother's Day booking texts" },
  { href: "/free-rebooking-script-generator", label: "Free rebooking scripts" },
];

/** Cross-links between free tools so one visit can become three. */
export default function MoreFreeTools({ current }: { current: string }) {
  return (
    <nav aria-label="More free tools" className="mt-6 flex flex-wrap gap-2">
      {TOOLS.filter((tool) => tool.href !== current).map((tool) => (
        <Link key={tool.href} href={tool.href} className="btn-secondary btn-sm">
          {tool.label}
        </Link>
      ))}
      <Link href="/free-tools" className="btn-secondary btn-sm">
        All free tools
      </Link>
    </nav>
  );
}
