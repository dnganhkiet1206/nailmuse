import type { Metadata } from "next";
import FreeMemorialDayTool from "@/components/FreeMemorialDayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Memorial Day Nail Booking Text Generator for Salons",
  description:
    "Memorial Day weekend opens summer: design-vote post (first bright summer set and sandal-ready pedicure vs clean neutral), regulars first pick with your holiday hours stated plainly, June/summer routine locked in one reply — no deposit. Free, no signup.",
  alternates: { canonical: "/free-memorial-day-nail-booking-text-generator" },
  openGraph: { title: "Free Memorial Day Nail Booking Text Generator for Salons", description: "Design-vote posts, regulars-first texts, summer-routine locks. Free, no signup.", url: "/free-memorial-day-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Memorial Day Nail Booking Text Generator for Salons", description: "Vote the look, fill long-weekend chairs, lock the summer routine. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free Memorial Day nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Memorial Day weekend is the unofficial start of summer —
        the first refresh before weddings, graduations, beach
        trips and outdoor events, and clients search whether you
        are even open on the holiday. Offer two lanes — the first
        bright summer set with a sandal-ready pedicure, and a
        clean neutral for clients who skip the theme — start with
        a design vote in early May, give regulars first pick with
        your holiday hours stated plainly, and lock the
        June/summer routine in the same reply. Keep the tone
        light and respectful. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeMemorialDayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill long-weekend chairs, lock the summer routine</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-memorial-day-nail-booking-text-generator" />
    </main>
  );
}
