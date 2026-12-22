import type { Metadata } from "next";
import FreeCancellationTool from "@/components/FreeCancellationTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Cancellation & Waitlist Text Generator for Nail Salons",
  description:
    "Fill a cancelled nail chair fast: copy-ready waitlist texts for the slot that just opened, the heads-up, and the last call. Free, no signup.",
  alternates: { canonical: "/free-cancellation-waitlist-text-generator" },
  openGraph: { title: "Free Cancellation & Waitlist Text Generator", description: "Copy-ready waitlist texts that fill a cancelled chair from your regulars first. Free, no signup.", url: "/free-cancellation-waitlist-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Cancellation & Waitlist Text Generator", description: "Copy-ready waitlist texts that fill a cancelled chair from your regulars first. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free cancellation & waitlist text generator</h1>
      <p className="mt-4 text-muted">
        A cancelled chair is money evaporating by the hour. Pick the moment
        you are in, name the one opening, and copy a text that fills it from
        your waitlist — regulars first, never a blast to your whole list.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeCancellationTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill every chair, every week</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-cancellation-waitlist-text-generator" />
    </main>
  );
}
