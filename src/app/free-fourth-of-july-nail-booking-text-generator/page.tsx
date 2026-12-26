import type { Metadata } from "next";
import FreeFourthOfJulyTool from "@/components/FreeFourthOfJulyTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Fourth of July Nail Booking Text Generator for Salons",
  description:
    "July is the Fourth of July and vacation peak: design-vote post (red, white and blue vs clean summer neutral), regulars first pick with your holiday hours stated plainly, mid-July refresh locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-fourth-of-july-nail-booking-text-generator" },
  openGraph: { title: "Free Fourth of July Nail Booking Text Generator for Salons", description: "Design-vote posts, regulars-first texts, holiday-pair locks. Free, no signup.", url: "/free-fourth-of-july-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Fourth of July Nail Booking Text Generator for Salons", description: "Vote the look, fill pre-holiday chairs, lock the refresh. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Fourth of July nail booking text generator</h1>
      <p className="mt-4 text-muted">
        July is the Fourth of July and vacation peak — red, white
        and blue sets and long-wear pedicures booked before the
        beach, lake or pool weekend, and clients searching whether
        you are even open on the holiday. Offer two lanes — patriotic,
        clean summer neutral for clients who skip the theme — start
        with a design vote in late June, give regulars first pick
        with your holiday hours stated plainly, and lock the mid-July
        refresh in the same reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeFourthOfJulyTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill pre-holiday chairs, lock the refresh</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-fourth-of-july-nail-booking-text-generator" />
    </main>
  );
}
