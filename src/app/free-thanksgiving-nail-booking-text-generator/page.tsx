import type { Metadata } from "next";
import FreeThanksgivingTool from "@/components/FreeThanksgivingTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Thanksgiving Nail Booking Text Generator for Salons",
  description:
    "The days before Thanksgiving fill first: design-vote post (cranberry vs clean nude with gold), regulars first pick, December holiday chair locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-thanksgiving-nail-booking-text-generator" },
  openGraph: { title: "Free Thanksgiving Nail Booking Text Generator for Salons", description: "Design-vote posts, regulars-first texts, December locks. Free, no signup.", url: "/free-thanksgiving-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Thanksgiving Nail Booking Text Generator for Salons", description: "Vote the look, fill Thanksgiving week, lock December. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Thanksgiving nail booking text generator</h1>
      <p className="mt-4 text-muted">
        The Monday to Wednesday before Thanksgiving are among the
        busiest salon days of the fall — family dinner, travel and
        photos all land on one Thursday. Offer two lanes — warm
        cranberry and espresso, clean nude with gold for clients
        who skip the theme — start with a design vote, give
        regulars first pick, and lock the December holiday chair
        in the same reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeThanksgivingTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill Thanksgiving week, lock December</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-thanksgiving-nail-booking-text-generator" />
    </main>
  );
}
