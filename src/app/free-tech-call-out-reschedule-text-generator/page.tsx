import type { Metadata } from "next";
import FreeTechCallOutTool from "@/components/FreeTechCallOutTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Tech Call-Out Reschedule Text Generator for Nail Salons",
  description:
    "Your tech called out and her whole book needs moving. One text per client with two real choices — another tech today or her tech's next opening, reply 1 or 2 — saves the day. Free, no signup.",
  alternates: { canonical: "/free-tech-call-out-reschedule-text-generator" },
  openGraph: { title: "Free Tech Call-Out Reschedule Text Generator for Nail Salons", description: "The two-choice text that saves a call-out morning's whole book. Free, no signup.", url: "/free-tech-call-out-reschedule-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Tech Call-Out Reschedule Text Generator for Nail Salons", description: "Two real choices, reply 1 or 2, no surprise tech. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free tech call-out reschedule text generator</h1>
      <p className="mt-4 text-muted">
        Every owner knows this morning: a tech calls out before
        opening and a full book has her name on it. The day is saved
        or lost in the first message. Never text a client until you
        can offer a real alternative in the same message — another
        tech today, or her usual tech&apos;s next opening — and let
        her reply 1 or 2. Apologize once, never share why your tech
        is out, and never move anyone without their reply: a
        surprise tech at the chair loses the client twice. Pick your
        two real times below and get the rescue text, the same-time
        cover text, and the one gentle follow-up.
      </p>
      <div className="mt-8">
        <FreeTechCallOutTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Save the whole book, not just today</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-tech-call-out-reschedule-text-generator" />
    </main>
  );
}
