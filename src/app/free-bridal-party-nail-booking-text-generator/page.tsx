import type { Metadata } from "next";
import FreeBridalPartyTool from "@/components/FreeBridalPartyTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Bridal Party Nail Booking Text Generator — Win the Group",
  description:
    "One bridal morning can out-earn a slow week. Reply to party inquiries fast and complete: seats together, per-person price, host perk, one next step. Free, no signup.",
  alternates: { canonical: "/free-bridal-party-nail-booking-text-generator" },
  openGraph: { title: "Free Bridal Party Nail Booking Text Generator", description: "The organizer messages several salons and books the first clear reply. Capacity, per-person price, host perk — copy-ready texts. Free, no signup.", url: "/free-bridal-party-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Bridal Party Nail Booking Text Generator", description: "Win bridal and bachelorette group bookings: inquiry reply, invite post, week-of confirmation. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free bridal party nail booking text generator</h1>
      <p className="mt-4 text-muted">
        One bridal or bachelorette morning can out-earn a whole slow
        week — and the organizer usually messages a handful of salons
        in one evening, then books the first clear reply. Answer fast
        and complete: how many you can seat together, the per-person
        price, one host perk, and a single next step.
      </p>
      <div className="mt-8">
        <FreeBridalPartyTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every chair full all week, not just party mornings</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-bridal-party-nail-booking-text-generator" />
    </main>
  );
}
