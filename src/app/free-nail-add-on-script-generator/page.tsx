import type { Metadata } from "next";
import FreeAddOnTool from "@/components/FreeAddOnTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Add-On Script Generator for Salons",
  description:
    "Raise the ticket without raising prices: one calm question mid-service, two add-on options with price and minutes said out loud, an easy no — plus the pre-visit text and menu post. Free, no signup.",
  alternates: { canonical: "/free-nail-add-on-script-generator" },
  openGraph: { title: "Free Nail Add-On Script Generator for Salons", description: "What the tech says at the chair so add-ons sell without sounding pushy. Free, no signup.", url: "/free-nail-add-on-script-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Add-On Script Generator for Salons", description: "Two priced options, asked once mid-service: she chooses which, not whether. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail add-on script generator</h1>
      <p className="mt-4 text-muted">
        The fastest raise needs no new client: one add-on question,
        asked mid-service instead of at the register, with two options
        so she chooses which — not whether. Price and minutes said out
        loud in the same sentence, asked once, with an easy no. Pick
        your two add-ons below and get the exact sentence your techs
        say at the chair, the pre-visit text, and the menu post. No
        % discount eating the owner&apos;s share — the ticket goes up,
        paid at the salon like always.
      </p>
      <div className="mt-8">
        <FreeAddOnTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Raise every ticket, one sentence at a time</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-add-on-script-generator" />
    </main>
  );
}
