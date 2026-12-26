import type { Metadata } from "next";
import FreeNewYearTool from "@/components/FreeNewYearTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free New Year's Eve Nail Text Generator for Salons",
  description:
    "The last chairs of the year, then a January refresh locked in the same reply. Copy-ready New Year's Eve texts: design-vote post, regulars first pick, January pair — no deposit. Free, no signup.",
  alternates: { canonical: "/free-new-year-nail-text-generator" },
  openGraph: { title: "Free New Year's Eve Nail Text Generator for Salons", description: "Design-vote posts, last-chairs texts, January refresh pairs. Free, no signup.", url: "/free-new-year-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free New Year's Eve Nail Text Generator for Salons", description: "Vote the look, fill the last chairs, lock January. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free New Year&apos;s Eve nail text generator</h1>
      <p className="mt-4 text-muted">
        January is the slow month, and it is won in the last week
        of December. Offer two lanes — sparkle and chrome, clean
        neutrals for clients who skip the theme — start with a
        design vote, give regulars first pick of the last times of
        the year, and lock the January refresh in the same reply.
        No deposit needed.
      </p>
      <div className="mt-8">
        <FreeNewYearTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill the last chairs, keep January</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-new-year-nail-text-generator" />
    </main>
  );
}
