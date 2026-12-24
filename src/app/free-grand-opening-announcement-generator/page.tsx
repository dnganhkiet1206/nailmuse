import type { Metadata } from "next";
import FreeGrandOpeningTool from "@/components/FreeGrandOpeningTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Grand Opening Announcement Generator for Nail Salons",
  description:
    "Coming soon, bookings open and opening week announcements that fill a new nail salon's first chairs. Your date, your address, your perk — free, no signup.",
  alternates: { canonical: "/free-grand-opening-announcement-generator" },
  openGraph: { title: "Free Grand Opening Announcement Generator for Nail Salons", description: "Three staged announcements that turn neighbors into a waitlist, then into booked chairs. Free, no signup.", url: "/free-grand-opening-announcement-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Grand Opening Announcement Generator for Nail Salons", description: "Coming soon, bookings open and opening week posts for new nail salons. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free grand opening announcement generator</h1>
      <p className="mt-4 text-muted">
        A new salon wins its first month before the doors open. Post in
        stages: coming soon collects a list of neighbors, bookings open
        gives that list first pick of chairs, and opening week shows the
        finished space with the address and hours. One small perk you
        choose beats a blanket percentage off — clients pay at the salon
        on the day.
      </p>
      <div className="mt-8">
        <FreeGrandOpeningTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn opening week into regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-grand-opening-announcement-generator" />
    </main>
  );
}
