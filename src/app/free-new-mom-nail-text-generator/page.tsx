import type { Metadata } from "next";
import FreeNewMomTool from "@/components/FreeNewMomTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free New Mom Nail Text Generator for Salons",
  description:
    "A regular who disappeared for the baby is a full-price regular again: one quiet reset hour, her person side by side, and a rhythm that fits. Free, no signup.",
  alternates: { canonical: "/free-new-mom-nail-text-generator" },
  openGraph: { title: "Free New Mom Nail Text Generator for Salons", description: "First reset, bring your person, back to rhythm. Free, no signup.", url: "/free-new-mom-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free New Mom Nail Text Generator for Salons", description: "Win back the regular who disappeared for the baby. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free new mom nail text generator</h1>
      <p className="mt-4 text-muted">
        She was a regular, then life got big and she vanished.
        The salon that welcomes her back with one quiet hour —
        short, easy nails, her person in the chair beside her,
        and a rhythm that fits her weeks now — wins a full-price
        regular again. Pick your details below and get the three
        texts at full price.
      </p>
      <div className="mt-8">
        <FreeNewMomTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From first reset to regular rhythm</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-new-mom-nail-text-generator" />
    </main>
  );
}
