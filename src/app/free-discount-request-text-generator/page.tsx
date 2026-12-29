import type { Metadata } from "next";
import FreePriceHoldTool from "@/components/FreePriceHoldTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Discount Request Reply Generator for Nail Salons",
  description:
    "Client asking for money off, or saying it is cheaper elsewhere? Hold your price kindly: same price for everyone, what is included, a simpler set instead, two real openings. Free, no signup.",
  alternates: { canonical: "/free-discount-request-text-generator" },
  openGraph: { title: "Free Discount Request Reply Generator for Nail Salons", description: "A kind no that keeps the client: same price for everyone, a simpler set instead, a chair to book. Free, no signup.", url: "/free-discount-request-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Discount Request Reply Generator for Nail Salons", description: "Hold your price, keep the client. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free discount request reply generator</h1>
      <p className="mt-4 text-muted">
        Every discount dollar comes out of the owner&apos;s
        share — your techs are paid on the original service
        total. So the reply matters: brief, no apology, same
        price for everyone, what is included, and a simpler
        set or a small perk instead of a price cut. Pick your
        details below and get all three replies.
      </p>
      <div className="mt-8">
        <FreePriceHoldTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Hold your price, keep the client</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-discount-request-text-generator" />
    </main>
  );
}
