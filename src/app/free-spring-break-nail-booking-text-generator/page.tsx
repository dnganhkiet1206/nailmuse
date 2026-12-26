import type { Metadata } from "next";
import FreeSpringBreakTool from "@/components/FreeSpringBreakTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Spring Break Nail Booking Text Generator for Salons",
  description:
    "Spring break is the first pedicure wave after winter: design-vote post (pastel vs clean spring neutral), regulars first pick before the trip, after-trip refresh locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-spring-break-nail-booking-text-generator" },
  openGraph: { title: "Free Spring Break Nail Booking Text Generator for Salons", description: "Design-vote posts, regulars-first texts, trip-pair locks. Free, no signup.", url: "/free-spring-break-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Spring Break Nail Booking Text Generator for Salons", description: "Vote the look, fill pre-trip chairs, lock the refresh. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free spring break nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Spring break is the first pedicure wave after the slow
        winter — travel nails and the first sandal-ready feet of
        the year, and the set belongs in the last few days
        before the trip. Offer two lanes — pastel and bright
        spring color, clean spring neutral for clients who skip
        the theme — start with a design vote, give regulars
        first pick, and lock the after-trip refresh in the same
        reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeSpringBreakTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill pre-trip chairs, lock the refresh</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-spring-break-nail-booking-text-generator" />
    </main>
  );
}
