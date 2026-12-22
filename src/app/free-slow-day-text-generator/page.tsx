import type { Metadata } from "next";
import FreeSlowDayTool from "@/components/FreeSlowDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Slow-Day Text Generator for Nail Salons",
  description:
    "Empty Tuesday chairs? Copy-ready texts that fill quiet weekday hours with a small perk — not a discount that trains regulars to wait. Free, no signup.",
  alternates: { canonical: "/free-slow-day-text-generator" },
  openGraph: { title: "Free Slow-Day Text Generator", description: "Fill quiet weekday chairs with a perk inside the window, two real times, no price slash. Free, no signup.", url: "/free-slow-day-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Slow-Day Text Generator", description: "Fill quiet weekday chairs with a perk inside the window, two real times, no price slash. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free slow-day text generator</h1>
      <p className="mt-4 text-muted">
        Saturday is booked out, Tuesday afternoon is empty. Fill the quiet
        block with a small perk and two real times — without cutting the
        price your weekend regulars happily pay.
      </p>
      <div className="mt-8">
        <FreeSlowDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Never stare at empty weekday chairs</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-slow-day-text-generator" />
    </main>
  );
}
