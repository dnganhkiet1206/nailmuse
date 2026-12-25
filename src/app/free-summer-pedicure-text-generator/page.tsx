import type { Metadata } from "next";
import FreeSummerPedicureTool from "@/components/FreeSummerPedicureTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Summer Pedicure Text Generator for Nail Salons",
  description:
    "Sandal season is the summer pedicure peak and pedicures rebook every two to four weeks. Copy-ready texts to open the season, text regulars first pick, and book the pre-vacation pedicure plus post-trip refresh — no deposit. Free, no signup.",
  alternates: { canonical: "/free-summer-pedicure-text-generator" },
  openGraph: { title: "Free Summer Pedicure Text Generator for Nail Salons", description: "Sandal season posts, regulars-first texts, vacation pairs. Free, no signup.", url: "/free-summer-pedicure-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Summer Pedicure Text Generator for Nail Salons", description: "Open sandal season, text regulars, book vacation pairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free summer pedicure text generator</h1>
      <p className="mt-4 text-muted">
        Pedicures are the summer peak behind graduation: sandal
        weather, vacation deadlines, and a two-to-four-week rebook
        cycle all season. Open the season early, text regulars first
        pick of two real times, and book both vacation visits in one
        reply — no deposit needed.
      </p>
      <div className="mt-8">
        <FreeSummerPedicureTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill sandal season first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-summer-pedicure-text-generator" />
    </main>
  );
}
