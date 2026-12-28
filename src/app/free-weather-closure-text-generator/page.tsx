import type { Metadata } from "next";
import FreeWeatherClosureTool from "@/components/FreeWeatherClosureTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Snow Day & Weather Closure Text Generator for Nail Salons",
  description:
    "One storm can put a whole day of chairs at risk. Heads-up tonight, one clear call in the morning, safety first — and two real makeup times, reply 1 or 2. Free, no signup.",
  alternates: { canonical: "/free-weather-closure-text-generator" },
  openGraph: { title: "Free Snow Day & Weather Closure Text Generator for Nail Salons", description: "Keep the storm day in your book: early heads-up, clear closure call, two makeup times, reply 1 or 2. Free, no signup.", url: "/free-weather-closure-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Snow Day & Weather Closure Text Generator for Nail Salons", description: "A snow day should be a moved day, not a lost week. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free snow day &amp; weather closure text generator</h1>
      <p className="mt-4 text-muted">
        One winter storm can put a full day of chairs at risk —
        and displaced fills that slip past their 2–3 week window
        quietly never rebook. What saves the book is the
        message: a heads-up the evening before, one clear call
        early in the morning instead of a stream of maybes,
        safety first in plain words, and two real makeup times
        in the same text — reply 1 or 2, storm clients first.
        A vague &ldquo;let me know what works&rdquo; loses the
        day; two specific openings she can claim in one tap
        keep it. Pick your weather and times below and get all
        three texts.
      </p>
      <div className="mt-8">
        <FreeWeatherClosureTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn a snow day into a moved day, not a lost week</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-weather-closure-text-generator" />
    </main>
  );
}
