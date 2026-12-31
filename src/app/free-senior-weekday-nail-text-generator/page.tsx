import type { Metadata } from "next";
import FreeSeniorWeekdayTool from "@/components/FreeSeniorWeekdayTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Senior Weekday Nail Text Generator for Salons",
  description:
    "The empty chair is a weekday chair: win retired and senior regulars with calm, unhurried midday care, bring-a-friend chairs side by side, and a fresh set before family visits. Free, no signup.",
  alternates: { canonical: "/free-senior-weekday-nail-text-generator" },
  openGraph: { title: "Free Senior Weekday Nail Text Generator for Salons", description: "Calm midday chairs, a loyal rhythm, no discount. Free, no signup.", url: "/free-senior-weekday-nail-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Senior Weekday Nail Text Generator for Salons", description: "Fill quiet Tue-Thu chairs with loyal senior regulars at full price. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free senior weekday nail text generator</h1>
      <p className="mt-4 text-muted">
        The empty chair is a weekday chair — late morning to
        early afternoon, when regulars are at work. Retired and
        senior clients already have those hours free: win them
        with calm, unhurried care, fill two chairs with a friend
        side by side, and time a fresh set before family visits.
        Pick your details below and get the three texts at full
        price.
      </p>
      <div className="mt-8">
        <FreeSeniorWeekdayTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">From quiet midday to loyal rhythm</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-senior-weekday-nail-text-generator" />
    </main>
  );
}
