import type { Metadata } from "next";
import FreeLaborDayTool from "@/components/FreeLaborDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Labor Day Nail Booking Text Generator for Salons",
  description:
    "Labor Day weekend is the last summer weekend and the hinge into fall: design-vote post (last bright summer vs first fall color), regulars first pick with your holiday hours stated plainly, September routine locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-labor-day-nail-booking-text-generator" },
  openGraph: { title: "Free Labor Day Nail Booking Text Generator for Salons", description: "Design-vote posts, regulars-first texts, September-routine locks. Free, no signup.", url: "/free-labor-day-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Labor Day Nail Booking Text Generator for Salons", description: "Vote the look, fill long-weekend chairs, lock the September routine. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Labor Day nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Labor Day weekend is the last summer weekend and the hinge
        into fall — late summer drifts, then September routines
        restart, and clients search whether you are even open on
        the holiday. Offer two lanes — one last bright summer set,
        the first fall color for clients ready to turn — start
        with a design vote in late August, give regulars first pick
        with your holiday hours stated plainly, and lock the
        September routine in the same reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeLaborDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill long-weekend chairs, lock the September routine</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-labor-day-nail-booking-text-generator" />
    </main>
  );
}
