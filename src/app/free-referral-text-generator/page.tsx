import type { Metadata } from "next";
import FreeReferralTool from "@/components/FreeReferralTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Referral Text Generator for Nail Salons",
  description:
    "Your happiest clients are your cheapest new clients. Copy-ready referral texts: ask the day after her visit, thank both sides, track by name. Free, no signup.",
  alternates: { canonical: "/free-referral-text-generator" },
  openGraph: { title: "Free Referral Text Generator", description: "Turn happy clients into new bookings: timed referral ask, bring-a-friend, thank-you loop. Free, no signup.", url: "/free-referral-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Referral Text Generator", description: "Turn happy clients into new bookings: timed referral ask, bring-a-friend, thank-you loop. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free referral text generator</h1>
      <p className="mt-4 text-muted">
        A friend&apos;s recommendation books faster than any ad — but only if
        you ask, at the right moment. Text her the day after her visit,
        thank both sides, and let happy clients fill your chairs.
      </p>
      <div className="mt-8">
        <FreeReferralTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn every happy client into your next booking</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-referral-text-generator" />
    </main>
  );
}
