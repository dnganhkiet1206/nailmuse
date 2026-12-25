import type { Metadata } from "next";
import FreeBackToSchoolTool from "@/components/FreeBackToSchoolTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Back-to-School Nail Text Generator for Salons",
  description:
    "Late August goes quiet while families reset for school. Copy-ready texts for the routine reset: practical sets, weekday times for teachers and parents, mom-and-student chairs, September routine locked — no deposit. Free, no signup.",
  alternates: { canonical: "/free-back-to-school-nail-text-generator" },
  openGraph: { title: "Free Back-to-School Nail Text Generator for Salons", description: "Routine-reset posts, weekday texts, September routine pairs. Free, no signup.", url: "/free-back-to-school-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Back-to-School Nail Text Generator for Salons", description: "Reset the routine, fill weekday chairs, lock September. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free back-to-school nail text generator</h1>
      <p className="mt-4 text-muted">
        Late August is the quiet stretch: vacations end, school
        logistics take over, and the regular rhythm loosens. Sell the
        routine reset — practical sets, after-school and teacher
        weekday times, mom-and-student chairs side by side — and lock
        the September routine in the same reply. No deposit needed.
      </p>
      <div className="mt-8">
        <FreeBackToSchoolTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill the August quiet stretch</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-back-to-school-nail-text-generator" />
    </main>
  );
}
