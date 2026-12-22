import type { Metadata } from "next";
import EmptyChairCalculator from "@/components/EmptyChairCalculator";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";
import ShareButton from "@/components/ShareButton";
import FreeToolHonestyNote from "@/components/FreeToolHonestyNote";

export const metadata: Metadata = {
  title: "Empty Chair Cost Calculator for Nail Salons",
  description:
    "How much do empty chairs cost your nail salon each month? Slide your chairs, slow hours and ticket size to see the real number.",
  alternates: { canonical: "/empty-chair-calculator" },
  openGraph: { title: "Empty Chair Cost Calculator for Nail Salons", description: "How much do empty chairs cost your nail salon each month? Slide your chairs, slow hours and ticket size to see the real number.", url: "/empty-chair-calculator", type: "website" },
  twitter: { card: "summary_large_image", title: "Empty Chair Cost Calculator for Nail Salons", description: "How much do empty chairs cost your nail salon each month? Slide your chairs, slow hours and ticket size to see the real number." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free calculator · no signup</p>
      <h1 className="page-title mt-3">What do empty chairs cost your salon?</h1>
      <p className="mt-4 text-muted">
        Slow Mondays and Tuesdays quietly eat more profit than rent. Put your real
        numbers in — most owners are shocked.
      </p>
      <FreeToolHonestyNote variant="calculator" />
      <div className="mt-8">
        <EmptyChairCalculator />
      </div>
      <div className="mt-8"><ShareButton /></div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Start filling them</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/empty-chair-calculator" />
    </main>
  );
}
