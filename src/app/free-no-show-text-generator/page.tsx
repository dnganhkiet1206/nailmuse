import type { Metadata } from "next";
import FreeNoShowTool from "@/components/FreeNoShowTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free No-Show Text Generator for Nail Salons",
  description:
    "Most salons quietly accept a 10–15% no-show rate. One warm same-day text — check she is okay, two real times, reply 1 or 2 — rebooks a third of them. No fee, no guilt. Free, no signup.",
  alternates: { canonical: "/free-no-show-text-generator" },
  openGraph: { title: "Free No-Show Text Generator for Nail Salons", description: "The same-day check-in and two-choice rebook text that turn a missed chair back into a regular. Free, no signup.", url: "/free-no-show-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free No-Show Text Generator for Nail Salons", description: "Check she's okay, reply 1 or 2, no guilt. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free no-show text generator</h1>
      <p className="mt-4 text-muted">
        Most salons quietly accept a 10–15% no-show rate — at a
        $65 ticket, three missed chairs a week is roughly $10,000
        a year from one chair. The recovery most owners skip is
        simple: reach out the same day, warmly, and about a third
        of one-time no-shows rebook. Check she is okay first,
        never guilt, and offer two real times — reply 1 or 2.
        One gentle follow-up the next morning, then stop. A
        second no-show gets a kind boundary, not a penalty: the
        next chair is confirmed by reply the day before. Pick
        your times below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeNoShowTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn missed chairs back into regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-no-show-text-generator" />
    </main>
  );
}
