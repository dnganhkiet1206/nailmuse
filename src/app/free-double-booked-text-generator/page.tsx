import type { Metadata } from "next";
import FreeDoubleBookedTool from "@/components/FreeDoubleBookedTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Double-Booked Text Generator for Nail Salons",
  description:
    "Two clients, one chair. The mistake is not what loses her — feeling brushed off is. Own it in one sentence and hand her two real choices, reply 1 or 2. Free, no signup.",
  alternates: { canonical: "/free-double-booked-text-generator" },
  openGraph: { title: "Free Double-Booked Text Generator for Nail Salons", description: "Own the double booking early: another tech today or first pick of a priority time, reply 1 or 2. Free, no signup.", url: "/free-double-booked-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Double-Booked Text Generator for Nail Salons", description: "Two clients, one chair — keep both. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free double-booked text generator</h1>
      <p className="mt-4 text-muted">
        Two clients, one chair — the scheduling mistake every
        owner dreads. The mistake itself is not what loses her;
        feeling brushed off is. The client who gets a verdict
        leaves the review and never returns, while the client
        who gets honesty and a choice stays. Own it in one
        plain sentence, never blame the other client or the
        app, then hand her two real options: keep today with
        another tech, or take first pick of a priority time
        held for her — reply 1 or 2, decided in one tap. Pick
        your times below and get all three texts.
      </p>
      <div className="mt-8">
        <FreeDoubleBookedTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn your worst scheduling day into loyalty</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-double-booked-text-generator" />
    </main>
  );
}
