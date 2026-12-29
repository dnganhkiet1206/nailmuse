import type { Metadata } from "next";
import FreeNewNeighborTool from "@/components/FreeNewNeighborTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free New Neighbor Welcome Text Generator for Nail Salons",
  description:
    "Someone just moved in nearby and has no nail salon yet. The partner pitch, the welcome card, and the gentle follow-up that turn a new neighbor into a regular. Free, no signup.",
  alternates: { canonical: "/free-new-neighbor-welcome-text-generator" },
  openGraph: { title: "Free New Neighbor Welcome Text Generator for Nail Salons", description: "New movers choose their salon in the first few weeks. Be the card the leasing office hands over. Free, no signup.", url: "/free-new-neighbor-welcome-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free New Neighbor Welcome Text Generator for Nail Salons", description: "Win the new neighbor before another salon does. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free new neighbor welcome text generator</h1>
      <p className="mt-4 text-muted">
        A person who just moved chooses her new places in the
        first few weeks — and a nail salon is a place she then
        sticks with every two to three weeks for years. The
        cheapest way in is not ads: it is the leasing office,
        the realtor handing over keys, and the businesses
        nearby, each handing over one small welcome card.
        Pick your details below and get the partner pitch, the
        welcome card, and the gentle follow-up for neighbors
        who asked to hear from you.
      </p>
      <div className="mt-8">
        <FreeNewNeighborTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Win the new neighbor first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-new-neighbor-welcome-text-generator" />
    </main>
  );
}
