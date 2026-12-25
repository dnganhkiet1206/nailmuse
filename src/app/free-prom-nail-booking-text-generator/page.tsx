import type { Metadata } from "next";
import FreePromTool from "@/components/FreePromTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Prom Nail Booking Text Generator for Salons",
  description:
    "Prom weekends compress into a few Fridays and Saturdays. Copy-ready texts to open prom bookings in March, reply to group inquiries with a dress-photo match, and confirm the headcount — no deposit. Free, no signup.",
  alternates: { canonical: "/free-prom-nail-booking-text-generator" },
  openGraph: { title: "Free Prom Nail Booking Text Generator for Salons", description: "Prom groups, side-by-side chairs, dress-matched sets. Free, no signup.", url: "/free-prom-nail-booking-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Prom Nail Booking Text Generator for Salons", description: "Open prom bookings, reply to groups, confirm headcounts. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free prom nail booking text generator</h1>
      <p className="mt-4 text-muted">
        Prom is the spring peak: several schools, the same few
        weekends, groups of friends who want chairs side by side.
        Open bookings in March, match the set to a dress photo, and
        confirm the headcount the week before — no deposit needed.
      </p>
      <div className="mt-8">
        <FreePromTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill prom weekends first</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-prom-nail-booking-text-generator" />
    </main>
  );
}
