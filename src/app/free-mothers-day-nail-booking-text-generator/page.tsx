import type { Metadata } from "next";
import FreeMothersDayTool from "@/components/FreeMothersDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Mother's Day Nail Booking Text Generator for Salons",
  description:
    "Mother's Day week fills first, and the money booking is two chairs side by side. Copy-ready texts for mom-and-me posts, first pick for regulars, and last real chairs — no gift card, no deposit. Free, no signup.",
  alternates: { canonical: "/free-mothers-day-nail-booking-text-generator" },
  openGraph: { title: "Free Mother's Day Nail Booking Text Generator for Salons", description: "Mom-and-me chairs side by side, first pick for regulars. Free, no signup.", url: "/free-mothers-day-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Mother's Day Nail Booking Text Generator for Salons", description: "Open mom-and-me chairs, text regulars first, fill the week. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Mother&apos;s Day nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Mother&apos;s Day is the May peak: the week fills first, and
        the booking worth chasing is two chairs side by side. Start
        three weeks ahead, give regulars first pick, and sell the
        hour together — not a discount, not a gift card.
      </p>
      <div className="mt-8">
        <FreeMothersDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill Mother&apos;s Day week first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-mothers-day-nail-booking-text-generator" />
    </main>
  );
}
