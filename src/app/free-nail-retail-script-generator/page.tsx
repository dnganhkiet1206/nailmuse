import type { Metadata } from "next";
import FreeRetailTool from "@/components/FreeRetailTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Salon Retail Script Generator — Sell Take-Home Care",
  description:
    "Cuticle oil, hand cream, take-home kits: the exact words at the chair, at the desk, and the refill text before her bottle runs dry. Retail margin without chair time. Free, no signup.",
  alternates: { canonical: "/free-nail-retail-script-generator" },
  openGraph: { title: "Free Nail Salon Retail Script Generator — Sell Take-Home Care", description: "One product she already felt in the chair, a routine she can keep, a refill nudge before it runs dry. Free, no signup.", url: "/free-nail-retail-script-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Salon Retail Script Generator — Sell Take-Home Care", description: "Sell the aftercare she already loves. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail salon retail script generator</h1>
      <p className="mt-4 text-muted">
        The shelf by the desk is the quietest money in the
        salon: retail needs no chair time, and the product
        she already felt during her appointment — cuticle oil
        first — sells as aftercare advice, not a pitch. Say
        it once at the chair with the bottle in hand, keep a
        take-home kit at the desk, and text her before the
        bottle runs dry so the refill lands on her next
        visit. Pick your details below and get all three
        scripts.
      </p>
      <div className="mt-8">
        <FreeRetailTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Sell the aftercare she already loves</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-retail-script-generator" />
    </main>
  );
}
