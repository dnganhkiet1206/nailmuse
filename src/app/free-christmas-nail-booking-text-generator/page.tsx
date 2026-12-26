import type { Metadata } from "next";
import FreeChristmasTool from "@/components/FreeChristmasTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Christmas Nail Booking Text Generator for Salons",
  description:
    "December is won in November: open the holiday book, regulars first pick of Christmas-week chairs, early-December refresh plus Christmas set locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-christmas-nail-booking-text-generator" },
  openGraph: { title: "Free Christmas Nail Booking Text Generator for Salons", description: "Holiday-book posts, regulars-first texts, December pairs. Free, no signup.", url: "/free-christmas-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Christmas Nail Booking Text Generator for Salons", description: "Vote the look, fill Christmas week, lock December. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Christmas nail booking text generator</h1>
      <p className="mt-4 text-muted">
        December is the biggest nail month of the year, and it is
        won in November. Offer two lanes — classic red and gold,
        clean winter neutrals for clients who skip the theme —
        start with a design vote, give regulars first pick of
        Christmas-week times, and lock the early-December refresh
        plus the Christmas set in the same reply. No deposit
        needed.
      </p>
      <div className="mt-8">
        <FreeChristmasTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill Christmas week, keep December full</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-christmas-nail-booking-text-generator" />
    </main>
  );
}
