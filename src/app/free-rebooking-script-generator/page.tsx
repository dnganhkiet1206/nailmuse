import type { Metadata } from "next";
import FreeCheckoutRebookTool from "@/components/FreeCheckoutRebookTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Salon Rebooking Script Generator — Book the Next Visit at Checkout",
  description:
    "The next appointment is easiest to book before she leaves the chair. Ready-to-say rebooking scripts by service cycle — in the chair, at the front desk, and for “I'll call later” — no discount, no deposit. Free, no signup.",
  alternates: { canonical: "/free-rebooking-script-generator" },
  openGraph: { title: "Free Salon Rebooking Script Generator", description: "Name the timing, offer two choices, book the next visit before she leaves. Free, no signup.", url: "/free-rebooking-script-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Salon Rebooking Script Generator", description: "Checkout rebooking scripts by service cycle. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free rebooking script generator for nail salons</h1>
      <p className="mt-4 text-muted">
        January is filled in December, and every month is filled at
        checkout: the client is happiest, the result is fresh, and the
        refresh date is predictable. Pick the service — get the exact
        lines your techs and front desk can say.
      </p>
      <div className="mt-8">
        <FreeCheckoutRebookTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never lose the “I&apos;ll call” clients</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-rebooking-script-generator" />
    </main>
  );
}
