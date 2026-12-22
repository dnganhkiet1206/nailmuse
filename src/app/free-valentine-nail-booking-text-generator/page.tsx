import type { Metadata } from "next";
import FreeValentineTool from "@/components/FreeValentineTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Valentine's Nail Booking Text Generator",
  description:
    "Fill Valentine's week chairs: copy-ready pre-book texts for regulars, Galentine's friend bookings and treat-yourself sets. Free, no signup.",
  alternates: { canonical: "/free-valentine-nail-booking-text-generator" },
  openGraph: { title: "Free Valentine's Nail Booking Text Generator", description: "Copy-ready Valentine's pre-book texts that fill slow-season February chairs. Free, no signup, copy in one tap.", url: "/free-valentine-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Valentine's Nail Booking Text Generator", description: "Copy-ready Valentine's pre-book texts that fill slow-season February chairs. Free, no signup, copy in one tap." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Valentine&apos;s booking text generator</h1>
      <p className="mt-4 text-muted">
        February is slow — except the week of Feb 14. Offer regulars first
        pick in late January, invite friends to book two chairs together, and
        book the March refresh at the chair. Two real times and an
        honest deadline, not a blanket discount.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeValentineTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Get your whole February written</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-valentine-nail-booking-text-generator" />
    </main>
  );
}
