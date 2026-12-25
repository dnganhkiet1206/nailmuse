import type { Metadata } from "next";
import FreeGraduationTool from "@/components/FreeGraduationTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Graduation Nail Booking Text Generator for Salons",
  description:
    "Graduation ceremonies land on fixed May/June dates and the money booking is the graduate plus family. Copy-ready texts to open bookings, reply with school colors, and confirm chairs ceremony week — no deposit. Free, no signup.",
  alternates: { canonical: "/free-graduation-nail-booking-text-generator" },
  openGraph: { title: "Free Graduation Nail Booking Text Generator for Salons", description: "School-color sets, family chairs side by side, ceremony-week timing. Free, no signup.", url: "/free-graduation-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Graduation Nail Booking Text Generator for Salons", description: "Open graduation bookings, reply to families, confirm chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free graduation nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Graduation is the May/June peak behind prom: fixed ceremony
        dates, Saturdays first, and mom or sister in the chair beside
        the graduate. Open bookings early, match the school colors,
        and confirm chairs ceremony week — no deposit needed.
      </p>
      <div className="mt-8">
        <FreeGraduationTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill graduation weeks first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-graduation-nail-booking-text-generator" />
    </main>
  );
}
