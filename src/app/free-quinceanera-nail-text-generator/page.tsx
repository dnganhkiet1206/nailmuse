import type { Metadata } from "next";
import FreeQuinceaneraTool from "@/components/FreeQuinceaneraTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Quinceañera Nail Text Generator for Salons",
  description:
    "One quinceañera morning can fill a row of chairs: her dress-matched set, damas and mom side by side. The planning invite, court booking and celebration-week texts. Free, no signup.",
  alternates: { canonical: "/free-quinceanera-nail-text-generator" },
  openGraph: { title: "Free Quinceañera Nail Text Generator for Salons", description: "Match her set to the dress, seat the whole court side by side. Free, no signup.", url: "/free-quinceanera-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Quinceañera Nail Text Generator for Salons", description: "Win the quinceañera court in planning season. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free quinceañera nail text generator</h1>
      <p className="mt-4 text-muted">
        A quinceañera is a group booking hiding in plain sight:
        her dress-matched set, her damas and mom photographed
        together all day, and a family that plans months ahead.
        Groups of five or more book three to five weeks out, and
        the set lands one to three days before the celebration.
        Pick your details below and get the planning invite, the
        court booking, and the celebration-week text that seats
        the whole row at full price.
      </p>
      <div className="mt-8">
        <FreeQuinceaneraTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Seat the whole court</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-quinceanera-nail-text-generator" />
    </main>
  );
}
