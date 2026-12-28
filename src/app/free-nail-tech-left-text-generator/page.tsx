import type { Metadata } from "next";
import FreeTechDepartureTool from "@/components/FreeTechDepartureTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Tech Left Text Generator for Salons",
  description:
    "Your tech quit and her regulars may follow her. Reach them in the first 48 hours: honest news, one new tech by name, her notes saved here, two real times — reply 1 or 2. Free, no signup.",
  alternates: { canonical: "/free-nail-tech-left-text-generator" },
  openGraph: { title: "Free Nail Tech Left Text Generator for Salons", description: "Keep her regulars when a tech moves on: honest heads-up, named new tech, saved notes, two real times. Free, no signup.", url: "/free-nail-tech-left-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Tech Left Text Generator for Salons", description: "She moved on; her book does not have to. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail tech left text generator</h1>
      <p className="mt-4 text-muted">
        When a tech quits, her regulars follow the person who
        remembered their color, shape and rhythm — unless the
        salon reaches them first. In the first 48 hours, tell
        them honestly she has moved on, introduce one new tech
        by name, show her notes are saved here, and give two
        real times to reply 1 or 2. Pick your times below and
        get all three texts.
      </p>
      <div className="mt-8">
        <FreeTechDepartureTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Her book stays with your salon</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-tech-left-text-generator" />
    </main>
  );
}
