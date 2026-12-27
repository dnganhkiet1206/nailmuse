import type { Metadata } from "next";
import FreeLateArrivalTool from "@/components/FreeLateArrivalTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Late Arrival Text Generator for Nail Salons",
  description:
    "A late client pushes every chair after her. One warm grace-period line in the confirmation, two real choices when she's running late, and a no-lecture plan at the chair keep the whole day on time. Free, no signup.",
  alternates: { canonical: "/free-late-arrival-text-generator" },
  openGraph: { title: "Free Late Arrival Text Generator for Nail Salons", description: "The grace-period line and two-choice text that stop one late arrival from cascading. Free, no signup.", url: "/free-late-arrival-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Late Arrival Text Generator for Nail Salons", description: "Warm grace line, reply 1 or 2, no lecture. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free late arrival text generator</h1>
      <p className="mt-4 text-muted">
        One client 15 minutes late forces a bad choice: shorten her
        service, push every chair after her, or turn her away — and
        the cascade is where the day&apos;s money leaks. The fix is
        boring and it works: one grace number shared warmly in the
        confirmation and reminder before she is ever late, two real
        choices in the moment — a simpler set today or a new time
        for the full service, reply 1 or 2 — and a warm plan at the
        chair instead of a lecture. Pick your grace period below and
        get all three texts.
      </p>
      <div className="mt-8">
        <FreeLateArrivalTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep the whole day on time</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-late-arrival-text-generator" />
    </main>
  );
}
