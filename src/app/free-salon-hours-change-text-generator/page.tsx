import type { Metadata } from "next";
import FreeHoursChangeTool from "@/components/FreeHoursChangeTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Salon Hours Change Text Generator for Nail Salons",
  description:
    "Changing your salon hours? More hours sit empty and a cut day silently loses regulars. Announce what changed and when it starts, protect booked appointments, end with two real times. Free, no signup.",
  alternates: { canonical: "/free-salon-hours-change-text-generator" },
  openGraph: { title: "Free Salon Hours Change Text Generator for Nail Salons", description: "Keep every regular through the schedule change: what changed, when it starts, a chair to book. Free, no signup.", url: "/free-salon-hours-change-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Salon Hours Change Text Generator for Nail Salons", description: "New hours, same regulars. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free salon hours change text generator</h1>
      <p className="mt-4 text-muted">
        January 1 is when salons reset their schedule —
        and regulars who discover their usual time is gone
        quietly book the salon whose hours still fit, while
        brand-new hours sit empty until someone hears about
        them. Announce what changed and when it starts, say
        what happens to booked appointments, and end with
        two real times. Pick your details below and get all
        three texts.
      </p>
      <div className="mt-8">
        <FreeHoursChangeTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">New hours, same regulars</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-salon-hours-change-text-generator" />
    </main>
  );
}
