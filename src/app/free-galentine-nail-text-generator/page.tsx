import type { Metadata } from "next";
import FreeGalentineTool from "@/components/FreeGalentineTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Galentine's Nail Text Generator for Salons",
  description:
    "Galentine's falls on a Saturday: the organizer books a row of friends side by side, one shared accent, and a March refresh after. Free, no signup.",
  alternates: { canonical: "/free-galentine-nail-text-generator" },
  openGraph: { title: "Free Galentine's Nail Text Generator for Salons", description: "Plan the row, matching accent, March refresh. Free, no signup.", url: "/free-galentine-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Galentine's Nail Text Generator for Salons", description: "One organizer fills a whole row of full-price chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Galentine&apos;s nail text generator</h1>
      <p className="mt-4 text-muted">
        Galentine&apos;s falls on a Saturday this year, and group
        plans are made in January. The salon that gives the
        organizer a row to book early — friends side by side, one
        shared accent, and a March refresh rebooked before they
        leave — fills full-price chairs while February is still
        quiet. Pick your details below and get the three texts at
        full price.
      </p>
      <div className="mt-8">
        <FreeGalentineTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From one row to regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-galentine-nail-text-generator" />
    </main>
  );
}
