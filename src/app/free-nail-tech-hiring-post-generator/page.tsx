import type { Metadata } from "next";
import FreeHiringPostTool from "@/components/FreeHiringPostTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Nail Tech Hiring Post Generator for Salon Owners",
  description:
    "One form, three copy-ready hiring posts: Vietnamese Facebook-group post, full English job-board post, short Instagram version. Real pay numbers, license required. Free, no signup.",
  alternates: { canonical: "/free-nail-tech-hiring-post-generator" },
  openGraph: { title: "Free Nail Tech Hiring Post Generator", description: "Hiring posts that get replies: skills, real pay, schedule, city, one way to apply — in Vietnamese and English. Free, no signup.", url: "/free-nail-tech-hiring-post-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Nail Tech Hiring Post Generator", description: "Copy-ready nail tech hiring posts for Facebook groups, job boards and Instagram. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free nail tech hiring post generator</h1>
      <p className="mt-4 text-muted">
        An empty chair on Saturday is money walking out the door — and good
        techs scroll past posts with no pay numbers. Say the skills, the real
        pay, the schedule and the city up front, in the language techs
        actually read, and the right replies come to you.
      </p>
      <div className="mt-8">
        <FreeHiringPostTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Fill the new tech&apos;s book, too</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-nail-tech-hiring-post-generator" />
    </main>
  );
}
