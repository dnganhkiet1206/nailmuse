import type { Metadata } from "next";
import FreeHalloweenTool from "@/components/FreeHalloweenTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Halloween Nail Text Generator for Salons",
  description:
    "October is the most shareable nail month. Copy-ready Halloween texts: design-vote post, regulars first pick of party-weekend times, after-Halloween refresh locked — no deposit. Free, no signup.",
  alternates: { canonical: "/free-halloween-nail-text-generator" },
  openGraph: { title: "Free Halloween Nail Text Generator for Salons", description: "Design-vote posts, party-weekend texts, refresh pairs. Free, no signup.", url: "/free-halloween-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Halloween Nail Text Generator for Salons", description: "Vote the look, fill party weekend, lock the refresh. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Halloween nail text generator</h1>
      <p className="mt-4 text-muted">
        October nails get shared — if you post early and offer two
        lanes: spooky-cute themed sets and deep fall neutrals for
        clients who skip the theme. Start with a design vote, give
        regulars first pick of party-weekend times, and lock the
        after-Halloween refresh in the same reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeHalloweenTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill party weekend, keep November</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-halloween-nail-text-generator" />
    </main>
  );
}
