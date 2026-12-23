import type { Metadata } from "next";
import FreePriceIncreaseTool from "@/components/FreePriceIncreaseTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Salon Price Increase Announcement Generator",
  description:
    "Announce new salon prices without losing regulars: a heads-up text for regulars first, a public post/sign, and a calm reply to pushback. Your date, your prices. Free, no signup.",
  alternates: { canonical: "/free-price-increase-announcement-generator" },
  openGraph: { title: "Free Price Increase Announcement Generator", description: "Tell regulars first, state the date and new prices plainly, honor booked appointments. Copy-ready texts. Free, no signup.", url: "/free-price-increase-announcement-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Price Increase Announcement Generator", description: "Copy-ready nail salon price update texts for regulars, social posts and pushback. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free price increase announcement generator</h1>
      <p className="mt-4 text-muted">
        Raising prices feels risky, but what actually costs you clients is a
        surprise at the register. Announce about four weeks ahead, let your
        regulars hear it from you first, state the date and the new prices
        plainly — and most clients simply stay.
      </p>
      <div className="mt-8">
        <FreePriceIncreaseTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every chair full after the update</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-price-increase-announcement-generator" />
    </main>
  );
}
