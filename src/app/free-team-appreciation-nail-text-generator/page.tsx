import type { Metadata } from "next";
import FreeTeamAppreciationTool from "@/components/FreeTeamAppreciationTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Team Appreciation Nail Text Generator for Salons",
  description:
    "A team appreciation day fills your quiet weekday row: one organizer, coworkers side by side, a short set menu. The organizer pitch, group booking and thank-you texts. Free, no signup.",
  alternates: { canonical: "/free-team-appreciation-nail-text-generator" },
  openGraph: { title: "Free Team Appreciation Nail Text Generator for Salons", description: "One organizer, a whole weekday row of chairs. Free, no signup.", url: "/free-team-appreciation-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Team Appreciation Nail Text Generator for Salons", description: "Fill quiet weekdays with team days that repeat quarterly. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free team appreciation nail text generator</h1>
      <p className="mt-4 text-muted">
        A team appreciation day is a weekday row of chairs
        hiding in plain sight: one organizer, coworkers side by
        side, a short set menu so everyone finishes together.
        Organizers plan about three weeks out — pitch the calm
        weekday now. Pick your details below and get the
        organizer pitch, the group booking, and the thank-you
        that books the next quarter at full price.
      </p>
      <div className="mt-8">
        <FreeTeamAppreciationTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Seat the whole team</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-team-appreciation-nail-text-generator" />
    </main>
  );
}
