import type { Metadata } from "next";
import FreeReviewRequestTool from "@/components/FreeReviewRequestTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Google Review Request Text Generator for Nail Salons",
  description:
    "Copy-ready texts that ask every client for an honest Google review — same day, longtime regulars, one gentle reminder. No incentives, no gating. Free, no signup.",
  alternates: { canonical: "/free-google-review-request-text-generator" },
  openGraph: { title: "Free Google Review Request Text Generator", description: "Ask every client for an honest Google review a few hours after her visit, with your direct review link. Free, no signup.", url: "/free-google-review-request-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Google Review Request Text Generator", description: "Copy-ready review request texts for nail salons — same-day ask, regulars, one reminder. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Google review request text generator</h1>
      <p className="mt-4 text-muted">
        New clients choose from Google reviews — and happy clients rarely
        leave one unprompted. Ask every client the same honest way, a few
        hours after her visit, and watch the reviews that fill chairs
        stack up.
      </p>
      <div className="mt-8">
        <FreeReviewRequestTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn happy clients into Google reviews</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-google-review-request-text-generator" />
    </main>
  );
}
