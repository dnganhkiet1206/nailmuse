import type { Metadata } from "next";
import FreeReviewTool from "@/components/FreeReviewTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Free Google Review Reply Generator for Nail Salons",
  description:
    "Calm, professional replies to 1–5 star Google reviews for nail salons. Free, no signup, copy in one tap.",
  alternates: { canonical: "/free-google-review-reply-generator" },
  openGraph: { title: "Free Google Review Reply Generator for Nail Salons", description: "Calm, professional replies to 1–5 star Google reviews for nail salons. Free, no signup, copy in one tap.", url: "/free-google-review-reply-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Google Review Reply Generator for Nail Salons", description: "Calm, professional replies to 1–5 star Google reviews for nail salons. Free, no signup, copy in one tap." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Google review reply generator</h1>
      <p className="mt-4 text-muted">
        A bad review answered calmly wins the next customer reading it. Pick the
        stars, copy a reply that protects your salon&apos;s name.
      </p>
      <FreeToolHonestyNote />
      <div className="mt-8">
        <FreeReviewTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Get more 5-star reviews</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-google-review-reply-generator" />
    </main>
  );
}
