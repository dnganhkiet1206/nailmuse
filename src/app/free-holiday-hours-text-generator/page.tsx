import type { Metadata } from "next";
import FreeHolidayHoursTool from "@/components/FreeHolidayHoursTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Holiday Hours Text Generator for Nail Salons",
  description:
    "Announce Christmas, New Year or Lunar New Year (Tet) hours and book the last chairs before you close. Closed-day reply and reopening texts included. Free, no signup.",
  alternates: { canonical: "/free-holiday-hours-text-generator" },
  openGraph: { title: "Free Holiday Hours Text Generator for Nail Salons", description: "Exact closed dates + last real openings book the chairs before and after the holiday. Free, no signup.", url: "/free-holiday-hours-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Holiday Hours Text Generator for Nail Salons", description: "Holiday hours announcement, closed-day reply and reopening texts for nail salons. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free holiday hours text generator</h1>
      <p className="mt-4 text-muted">
        A closure nobody announced sends callers to the next salon on
        Google — and regulars who leave for the holidays without a next
        appointment are the slow January you feel later. One clear
        message with exact dates and the last real openings books the
        chairs on both sides of the holiday. No discount needed: the
        deadline is real.
      </p>
      <div className="mt-8">
        <FreeHolidayHoursTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every chair full after the holiday too</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-holiday-hours-text-generator" />
    </main>
  );
}
