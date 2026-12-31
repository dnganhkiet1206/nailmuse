import type { Metadata } from "next";
import FreeCollegeCampusTool from "@/components/FreeCollegeCampusTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free College Campus Nail Text Generator for Salons",
  description:
    "Students are back for the semester: a fresh set before classes, roommates side by side in one row, and a weekday rhythm between classes. Free, no signup.",
  alternates: { canonical: "/free-college-campus-nail-text-generator" },
  openGraph: { title: "Free College Campus Nail Text Generator for Salons", description: "Back to campus, roommates row, semester rhythm. Free, no signup.", url: "/free-college-campus-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free College Campus Nail Text Generator for Salons", description: "Win the semester: one returning student, a whole row of chairs. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free college campus nail text generator</h1>
      <p className="mt-4 text-muted">
        January chairs sit empty while students stream back to
        campus. The salon that seats her first — a fresh set
        before classes, her roommates in the row beside her, and
        a weekday rhythm between classes — wins a full-price
        regular all semester. Pick your details below and get
        the three texts at full price.
      </p>
      <div className="mt-8">
        <FreeCollegeCampusTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From back-to-campus to semester rhythm</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-college-campus-nail-text-generator" />
    </main>
  );
}
