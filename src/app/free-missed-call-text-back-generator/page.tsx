import type { Metadata } from "next";
import FreeMissedCallTool from "@/components/FreeMissedCallTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Missed-Call Text-Back Generator for Nail Salons",
  description:
    "Never lose a booking to an unanswered phone: copy-ready text-back messages for missed calls, after-hours calls and next-morning follow-ups. Free, no signup.",
  alternates: { canonical: "/free-missed-call-text-back-generator" },
  openGraph: { title: "Free Missed-Call Text-Back Generator", description: "Copy-ready text-backs that save the booking when nobody can answer the salon phone. Free, no signup.", url: "/free-missed-call-text-back-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Missed-Call Text-Back Generator", description: "Copy-ready text-backs that save the booking when nobody can answer the salon phone. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free missed-call text-back generator</h1>
      <p className="mt-4 text-muted">
        Your hands are busy with a set, the phone rings, and she books the
        next salon on Google instead. A short text back within minutes saves
        that booking — pick when she called, add your next opening, and copy.
      </p>
      <div className="mt-8">
        <FreeMissedCallTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never let a quiet phone cost you a client</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-missed-call-text-back-generator" />
    </main>
  );
}
