import type { Metadata } from "next";
import FreeAppointmentTool from "@/components/FreeAppointmentTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Appointment Confirmation Text Generator for Nail Salons",
  description:
    "Cut no-shows without deposits: copy-ready confirmation texts for the day before, the morning of, and a warm win-back if she misses. Free, no signup.",
  alternates: { canonical: "/free-appointment-confirmation-text-generator" },
  openGraph: { title: "Free Appointment Confirmation Text Generator", description: "Copy-ready confirmation texts that keep chairs full — no deposit, no no-show fee. Free, no signup.", url: "/free-appointment-confirmation-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Appointment Confirmation Text Generator", description: "Copy-ready confirmation texts that keep chairs full — no deposit, no no-show fee. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free appointment confirmation text generator</h1>
      <p className="mt-4 text-muted">
        A no-show is a chair that was sold and turned into nothing. Confirm
        the day before, nudge the morning of, and make rescheduling one
        reply — no deposit, no fee, no guilt trip.
      </p>
      <div className="mt-8">
        <FreeAppointmentTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Keep every booked chair full</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-appointment-confirmation-text-generator" />
    </main>
  );
}
