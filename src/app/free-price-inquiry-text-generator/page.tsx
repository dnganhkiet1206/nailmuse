import type { Metadata } from "next";
import FreePriceInquiryTool from "@/components/FreePriceInquiryTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Price Inquiry Text Generator for Nail Salons",
  description:
    "Turn 'how much?' into a booking: copy-ready fast replies, next-day nudges and warm last hellos for price inquiries that went quiet. Free, no signup.",
  alternates: { canonical: "/free-price-inquiry-text-generator" },
  openGraph: { title: "Free Price Inquiry Text Generator", description: "Copy-ready texts that turn price inquiries into bookings — answer fast with your price and two real times. Free, no signup.", url: "/free-price-inquiry-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Price Inquiry Text Generator", description: "Copy-ready texts that turn price inquiries into bookings — answer fast with your price and two real times. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free price inquiry text generator</h1>
      <p className="mt-4 text-muted">
        She asked your price — then went quiet. That is your warmest lead,
        not a lost one. Answer fast with your price and two real times,
        nudge once tomorrow, and turn &ldquo;how much?&rdquo; into a chair.
      </p>
      <div className="mt-8">
        <FreePriceInquiryTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never lose a price inquiry quietly</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-price-inquiry-text-generator" />
    </main>
  );
}
