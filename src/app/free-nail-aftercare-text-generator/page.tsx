import type { Metadata } from "next";
import FreeAftercareTool from "@/components/FreeAftercareTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Aftercare Text Generator for Salons",
  description:
    "Send aftercare in writing the same day: oil every day, gloves for wet work, never peel, your free-fix window with a photo first, and the return date that books the next visit. Free, no signup.",
  alternates: { canonical: "/free-nail-aftercare-text-generator" },
  openGraph: { title: "Free Nail Aftercare Text Generator for Salons", description: "The aftercare text that makes sets last and fixes stay short. Free, no signup.", url: "/free-nail-aftercare-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Aftercare Text Generator for Salons", description: "Oil daily, gloves, no peeling, named fix window, return date. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail aftercare text generator</h1>
      <p className="mt-4 text-muted">
        What she does in the first week decides how long the set lasts —
        and who pays when it does not. Send aftercare in writing the
        same day: cuticle oil every day, gloves for dishes and
        cleaning, never pick or peel, your free-fix window with a photo
        first, and the return date that quietly books the next visit.
        Pick your service and window below and get the text for today,
        the card for the counter, and the gentle check-in a few days
        later. No invented guarantees — only your own words.
      </p>
      <div className="mt-8">
        <FreeAftercareTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Sets that last, chairs that stay paid</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-aftercare-text-generator" />
    </main>
  );
}
