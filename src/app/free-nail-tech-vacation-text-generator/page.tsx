import type { Metadata } from "next";
import FreeTechVacationTool from "@/components/FreeTechVacationTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Tech Vacation Text Generator for Salons",
  description:
    "Your tech is away for weeks and her regulars still come due. Tell them early, give two real choices — before she goes or her first week back — name the cover tech, and she returns to a full book. Free, no signup.",
  alternates: { canonical: "/free-nail-tech-vacation-text-generator" },
  openGraph: { title: "Free Nail Tech Vacation Text Generator for Salons", description: "Keep her regulars through a long trip: early heads-up, two real choices, named cover tech, first week back for regulars. Free, no signup.", url: "/free-nail-tech-vacation-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Tech Vacation Text Generator for Salons", description: "She goes away for weeks; her book does not have to. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail tech vacation text generator</h1>
      <p className="mt-4 text-muted">
        When a tech takes a long trip home, her regulars still
        come due every two to three weeks — right in the middle
        of the gap. If they hear nothing, they quietly book the
        salon down the road, and some never come back. What
        keeps them is one early text with a real choice: a
        chair before she goes, or first pick of her first week
        back, with a cover tech she trusts in between. Pick
        your times below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeTechVacationTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">She returns to a full book</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-tech-vacation-text-generator" />
    </main>
  );
}
