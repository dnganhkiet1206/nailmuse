import type { Metadata } from "next";
import FreeTaxRefundTool from "@/components/FreeTaxRefundTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Tax-Refund Season Nail Upgrade Text Generator for Salons",
  description:
    "Late February into March, refunds land and clients upgrade: full set instead of a fill, deluxe pedicure, nail art, two chairs with a friend. Copy-ready texts that raise the ticket — no discount. Free, no signup.",
  alternates: { canonical: "/free-tax-refund-nail-upgrade-text-generator" },
  openGraph: { title: "Free Tax-Refund Season Nail Upgrade Text Generator for Salons", description: "Treat-yourself season: sell the upgrade, not a discount. Free, no signup.", url: "/free-tax-refund-nail-upgrade-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Tax-Refund Season Nail Upgrade Text Generator for Salons", description: "Upgrade texts for regulars, a treat-yourself post, and a two-chair friend invite. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free tax-refund season upgrade text generator</h1>
      <p className="mt-4 text-muted">
        After Valentine&apos;s, late February into March is
        treat-yourself season: refunds land, and clients choose the
        upgrade they skipped all winter — a full set instead of a fill,
        a deluxe pedicure, the nail art they saved. Raise the ticket
        instead of discounting.
      </p>
      <div className="mt-8">
        <FreeTaxRefundTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Sell the upgrade, not a discount</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-tax-refund-nail-upgrade-text-generator" />
    </main>
  );
}
