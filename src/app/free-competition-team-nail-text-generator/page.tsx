import type { Metadata } from "next";
import FreeCompetitionTeamTool from "@/components/FreeCompetitionTeamTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Competition Team Nail Text Generator for Salons",
  description:
    "Comp season peaks January–March when chairs sit quiet: one team mom books the team and their moms side by side, short stage-ready sets in team colors. The pitch, group booking and thank-you texts. Free, no signup.",
  alternates: { canonical: "/free-competition-team-nail-text-generator" },
  openGraph: { title: "Free Competition Team Nail Text Generator for Salons", description: "One team mom, a whole row of chairs, every comp. Free, no signup.", url: "/free-competition-team-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Competition Team Nail Text Generator for Salons", description: "Fill quiet January chairs with comp rows that repeat all season. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free competition team nail text generator</h1>
      <p className="mt-4 text-muted">
        Competition season peaks January to March — exactly
        when chairs sit quiet. One team mom books the whole
        row: team and moms side by side, short stage-ready
        sets in team colors, coach rules checked first. Pick
        your details below and get the team-mom pitch, the
        group booking, and the thank-you that books the next
        competition at full price.
      </p>
      <div className="mt-8">
        <FreeCompetitionTeamTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Seat the whole squad</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-competition-team-nail-text-generator" />
    </main>
  );
}
