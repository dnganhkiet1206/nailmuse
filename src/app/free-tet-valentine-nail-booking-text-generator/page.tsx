import type { Metadata } from "next";
import FreeTetValentineTool from "@/components/FreeTetValentineTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Tet & Valentine's Nail Booking Text Generator for Salons",
  description:
    "Tet and Valentine's land about a week apart. Book both visits in one reply: a lucky red-and-gold Tet set for regulars first, then a short Valentine color-change refresh. Free, no signup.",
  alternates: { canonical: "/free-tet-valentine-nail-booking-text-generator" },
  openGraph: { title: "Free Tet & Valentine's Nail Booking Text Generator for Salons", description: "Two February deadlines, one reply: Tet set first, Valentine refresh a week later. Free, no signup.", url: "/free-tet-valentine-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Tet & Valentine's Nail Booking Text Generator for Salons", description: "Book the Tet set and the Valentine refresh in one text. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Tet &amp; Valentine&apos;s booking text generator</h1>
      <p className="mt-4 text-muted">
        February is slow — except two deadlines about a week apart. In
        2027 Tet falls on Saturday, February 6 and Valentine&apos;s Day
        on Sunday, February 14. A Tet set is only a week old at
        Valentine&apos;s: too soon for a full fill, perfect for a short
        color-change refresh. Give regulars first pick and book both
        visits in one reply.
      </p>
      <div className="mt-8">
        <FreeTetValentineTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Plan both peaks, not one</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-tet-valentine-nail-booking-text-generator" />
    </main>
  );
}
