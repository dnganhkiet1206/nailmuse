import type { Metadata } from "next";
import FreeJobInterviewTool from "@/components/FreeJobInterviewTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Job Interview Nail Text Generator for Salons",
  description:
    "January is peak job-search season when chairs sit quiet: book the interview set a day or two ahead, refresh it for the final round, then turn the first week at the new job into her usual rhythm. Free, no signup.",
  alternates: { canonical: "/free-job-interview-nail-text-generator" },
  openGraph: { title: "Free Job Interview Nail Text Generator for Salons", description: "Interview week to first week: one career moment, a standing rhythm. Free, no signup.", url: "/free-job-interview-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Job Interview Nail Text Generator for Salons", description: "Fill quiet January chairs with interview-ready sets that become regulars. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free job interview nail text generator</h1>
      <p className="mt-4 text-muted">
        January is peak job-search season — exactly when
        chairs sit quiet. Book the interview set a day or two
        ahead so it looks fresh but settled, refresh it for
        the final round, then turn the first week at the new
        job into her usual rhythm. Pick your details below
        and get the three texts at full price.
      </p>
      <div className="mt-8">
        <FreeJobInterviewTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From interview week to every week</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-job-interview-nail-text-generator" />
    </main>
  );
}
