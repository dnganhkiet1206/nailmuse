import type { Metadata } from "next";
import FreeJustEngagedTool from "@/components/FreeJustEngagedTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Just Engaged Nail Text Generator for Salons",
  description:
    "December is proposal month. The congrats text, the engagement-photo set, and the planning rhythm that win the bride in the week she gets the ring. Free, no signup.",
  alternates: { canonical: "/free-just-engaged-nail-text-generator" },
  openGraph: { title: "Free Just Engaged Nail Text Generator for Salons", description: "She just got the ring — everyone will zoom in on that hand. Win her ring-photo set this week. Free, no signup.", url: "/free-just-engaged-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Just Engaged Nail Text Generator for Salons", description: "Win the bride before another salon does. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free just engaged nail text generator</h1>
      <p className="mt-4 text-muted">
        About 40% of proposals land between Thanksgiving and
        Valentine&apos;s Day, December is the top month, and
        most couples start planning within weeks. Her first
        nail need is now: ring close-up photos everyone will
        zoom into, then engagement photos, then a year of
        planning visits before the bridal party chairs. Pick
        your details below and get the congrats text, the
        photo-ready set invite, and the planning rhythm that
        keeps her until the big day.
      </p>
      <div className="mt-8">
        <FreeJustEngagedTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Win the bride first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-just-engaged-nail-text-generator" />
    </main>
  );
}
