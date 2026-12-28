import type { Metadata } from "next";
import FreeSalonMoveTool from "@/components/FreeSalonMoveTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Salon Moving Text Generator for Nail Salons",
  description:
    "Moving your nail salon? Tell regulars before they reach a locked door: heads-up weeks ahead, last days at the old spot, first chairs at the new home — address, parking, two real times. Free, no signup.",
  alternates: { canonical: "/free-salon-moving-text-generator" },
  openGraph: { title: "Free Salon Moving Text Generator for Nail Salons", description: "Keep every regular through the move: early heads-up, new address and parking, a chair to book. Free, no signup.", url: "/free-salon-moving-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Salon Moving Text Generator for Nail Salons", description: "New door, same regulars. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free salon moving text generator</h1>
      <p className="mt-4 text-muted">
        When a salon moves, regulars must hear it from you
        before they show up at a locked door. Send a calm
        heads-up two to three weeks ahead, a note around the
        last day at the old spot, and an opening message with
        parking and first chairs to book. Pick your details
        below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeSalonMoveTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">New door, same regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-salon-moving-text-generator" />
    </main>
  );
}
