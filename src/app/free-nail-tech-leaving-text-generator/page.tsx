import type { Metadata } from "next";
import FreeTechChangeTool from "@/components/FreeTechChangeTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Tech Leaving Text Generator — Keep Her Clients",
  description:
    "Your nail tech quit? Text her regulars first: a warm hand-off, introduce the tech taking over by name, two real openings. Keep the book. Free, no signup.",
  alternates: { canonical: "/free-nail-tech-leaving-text-generator" },
  openGraph: { title: "Free Nail Tech Leaving Text Generator", description: "Clients book the person, not the salon. Hear it from you first, wish her well, introduce her replacement. Copy-ready texts. Free, no signup.", url: "/free-nail-tech-leaving-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Tech Leaving Text Generator", description: "Keep her regulars when a nail tech leaves: hand-off text, new-tech intro, one gentle follow-up. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail tech leaving text generator</h1>
      <p className="mt-4 text-muted">
        Clients book the person, not the salon — so when a tech leaves,
        her regulars follow her or quietly drift. What saves the book is
        hearing it from you first: a warm hand-off, her replacement
        introduced by name, and two real openings for the next visit.
      </p>
      <div className="mt-8">
        <FreeTechChangeTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every chair full after the hand-off</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-tech-leaving-text-generator" />
    </main>
  );
}
