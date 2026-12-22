import type { Metadata } from "next";
import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = {
  title: "Polisha AI vs GlossGenius, Fresha & Vagaro — Honest Comparison",
  description:
    "Booking software runs your calendar. Polisha AI fills it: weekly posts, empty-chair campaigns, rebook reminders and Google reviews for $19/month.",
  alternates: { canonical: "/polisha-vs-booking-software" },
  openGraph: { title: "Polisha AI vs GlossGenius, Fresha & Vagaro — Honest Comparison", description: "Booking software runs your calendar. Polisha AI fills it: weekly posts, empty-chair campaigns, rebook reminders and Google reviews for $19/month.", url: "/polisha-vs-booking-software", type: "website" },
  twitter: { card: "summary_large_image", title: "Polisha AI vs GlossGenius, Fresha & Vagaro — Honest Comparison", description: "Booking software runs your calendar. Polisha AI fills it: weekly posts, empty-chair campaigns, rebook reminders and Google reviews for $19/month." },
};

const ROWS: [string, string, string][] = [
  ["Main job", "Booking, payments, POS", "Marketing that fills chairs"],
  ["Typical price", "$20–56/month + add-ons", "$19/month, 14-day free trial"],
  ["Weekly social posts written for you", "Templates / add-ons", "One click, your services & prices"],
  ["Fill today's empty chairs", "Waitlist features on higher tiers", "Post + story + SMS bundle"],
  ["Remind clients to rebook", "Appointment reminders", "Due-for-a-fill list, batch messages"],
  ["Google review kit", "Varies by plan", "Counter card + text + thank-you post"],
  ["Vietnamese interface", "No", "Yes — content in natural English"],
  ["Replace your current system?", "Yes, migration needed", "No — works alongside your POS"],
];

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Honest comparison</p>
      <h1 className="page-title mt-3">Keep your booking software. Add the part that fills it.</h1>
      <p className="mt-4 text-muted">
        GlossGenius, Fresha and Vagaro are good at calendars and card payments.
        They are not built to write your posts every week, chase slow Tuesdays,
        or bring regulars back before they drift. That is the whole job of Polisha AI.
      </p>
      <div className="card mt-8 overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-sand/60">
              <th className="p-4 font-semibold"></th>
              <th className="p-4 font-semibold">Booking suites</th>
              <th className="p-4 font-semibold text-rose-dark">Polisha AI</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, them, us]) => (
              <tr key={label} className="border-b border-line last:border-0">
                <th className="p-4 font-semibold">{label}</th>
                <td className="p-4 text-muted">{them}</td>
                <td className="p-4">{us}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted">
        Competitor pricing summarized from public pricing pages, Dec 2026; check
        their sites for current figures.
      </p>
      <p className="mt-4 text-sm text-muted">
        On a specific platform? See the honest breakdowns:{" "}
        <Link href="/polisha-vs-glossgenius" className="font-semibold text-rose-dark hover:underline">
          Polisha vs GlossGenius
        </Link>{" "}
        ·{" "}
        <Link href="/polisha-vs-fresha" className="font-semibold text-rose-dark hover:underline">
          Polisha vs Fresha
        </Link>{" "}
        ·{" "}
        <Link href="/polisha-vs-vagaro" className="font-semibold text-rose-dark hover:underline">
          Polisha vs Vagaro
        </Link>
        . Comparing Vietnamese-focused tools instead?{" "}
        <Link href="/polisha-vs-benadep" className="font-semibold text-rose-dark hover:underline">
          Polisha vs Benadep
        </Link>{" "}
        ·{" "}
        <Link href="/polisha-vs-gostartop" className="font-semibold text-rose-dark hover:underline">
          Polisha vs GoStarTop
        </Link>
        .
      </p>
      <div className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold">Try the marketing layer free</h2>
        <p className="mt-2 text-sm text-muted">
          Reserve a 14-day trial, or start with the{" "}
          <Link href="/free-nail-caption-generator" className="font-semibold text-rose-dark hover:underline">
            free caption generator
          </Link>.
        </p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
    </main>
  );
}
