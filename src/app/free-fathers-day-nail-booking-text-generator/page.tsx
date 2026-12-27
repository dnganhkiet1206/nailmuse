import type { Metadata } from "next";
import FreeFathersDayTool from "@/components/FreeFathersDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Father's Day Nail Booking Text Generator for Salons",
  description:
    "Father's Day is bought by wives and daughters who already sit in your chairs: dad-and-me post (two chairs side by side vs dad solo first pedicure), regulars first pick of the weekend, dad's next visit locked in one reply — no gift card, no deposit. Free, no signup.",
  alternates: { canonical: "/free-fathers-day-nail-booking-text-generator" },
  openGraph: { title: "Free Father's Day Nail Booking Text Generator for Salons", description: "Dad-and-me posts, regulars-first texts, dad's next visit locked. Free, no signup.", url: "/free-fathers-day-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Father's Day Nail Booking Text Generator for Salons", description: "Two chairs side by side, dad's first pedicure, summer routine locked. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Father&apos;s Day nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Father&apos;s Day is bought mainly by wives and daughters —
        regulars you already have. Instead of a gift card or a
        blanket discount, book two chairs side by side: dad plus
        daughter, wife or son, paid at the salon on the day, with
        a dad-solo lane for his first pedicure or manicure —
        clean buffed nails, a longer massage, no polish unless
        he asks. Open the book in early June, give regulars first
        pick of the weekend, and lock dad&apos;s next visit in
        the same reply so his first pedicure becomes a summer
        routine. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeFathersDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill Father&apos;s Day chairs, win dad as a regular</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-fathers-day-nail-booking-text-generator" />
    </main>
  );
}
