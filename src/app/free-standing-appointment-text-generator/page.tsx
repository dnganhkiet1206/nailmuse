import type { Metadata } from "next";
import FreeStandingTool from "@/components/FreeStandingTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Standing Appointment Text Generator for Nail Salons",
  description:
    "Turn regulars who rebook one visit at a time into a standing chair: same day and time on her usual rhythm, reminder before every visit, move or skip with one reply — no prepaid plan, no membership, no deposit. Free, no signup.",
  alternates: { canonical: "/free-standing-appointment-text-generator" },
  openGraph: { title: "Free Standing Appointment Text Generator for Nail Salons", description: "Offer, confirm and post standing chairs for regulars. Free, no signup.", url: "/free-standing-appointment-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Standing Appointment Text Generator for Nail Salons", description: "Same chair, same time, every cycle — slow months inherit a filled book. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free standing appointment text generator</h1>
      <p className="mt-4 text-muted">
        Slow months are won before they start. A regular who rebooks
        one visit at a time has to decide again every cycle — and in
        January she drifts. A standing chair decides once: same day,
        same time, her usual service on her usual rhythm, held before
        the weekend book fills. Offer it at checkout or by text,
        confirm with a reminder before every visit, and sell the easy
        exit — move or skip any visit with one reply, no lock-in,
        each visit paid at the salon like always. No prepaid plan,
        no membership, no deposit.
      </p>
      <div className="mt-8">
        <FreeStandingTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill slow months with standing chairs</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-standing-appointment-text-generator" />
    </main>
  );
}
