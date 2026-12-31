import type { Metadata } from "next";
import FreeGameDayTool from "@/components/FreeGameDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Game Day Nail Text Generator for Salons",
  description:
    "The big game lands on Valentine's Day: party-ready team-color sets, watch-party friends side by side, and a calm reset after. Free, no signup.",
  alternates: { canonical: "/free-game-day-nail-text-generator" },
  openGraph: { title: "Free Game Day Nail Text Generator for Salons", description: "Party-ready, watch-party row, after-game reset. Free, no signup.", url: "/free-game-day-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Game Day Nail Text Generator for Salons", description: "Win game week: one weekend, two deadlines, full-price chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free game day nail text generator</h1>
      <p className="mt-4 text-muted">
        This year the big game falls on Valentine&apos;s Day, so
        one weekend holds two deadlines. The salon that fills
        Thursday to Saturday first — a party-ready set that works
        for the watch party and the date, her friends in the row
        beside her, and a calm reset after — wins full-price
        chairs in the slowest stretch of winter. Pick your
        details below and get the three texts at full price.
      </p>
      <div className="mt-8">
        <FreeGameDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From party-ready to regular rhythm</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-game-day-nail-text-generator" />
    </main>
  );
}
