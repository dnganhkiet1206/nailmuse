import type { Metadata } from "next";
import FreeRunningBehindTool from "@/components/FreeRunningBehindTool";
import ShareButton from "@/components/ShareButton";
import WaitlistForm from "@/components/WaitlistForm";
import MoreFreeTools from "@/components/MoreFreeTools";

export const metadata: Metadata = {
  title: "Free Running Behind Text Generator for Nail Salons",
  description:
    "Sets run over all the time. The delay is not what loses the client — the ambush is. One early heads-up with a concrete new arrival time turns a lobby wait into time she gets back. Free, no signup.",
  alternates: { canonical: "/free-running-behind-text-generator" },
  openGraph: { title: "Free Running Behind Text Generator for Nail Salons", description: "Warn her before she leaves home: a concrete new time, one apology, and a real choice past 30 minutes. Free, no signup.", url: "/free-running-behind-text-generator", type: "website" },
  twitter: { card: "summary_large_image", title: "Free Running Behind Text Generator for Nail Salons", description: "Come at 3:20 instead of 3:00 — no wait, no bad review. Free, no signup." },
};

export default function Page() {
  return (
    <main className="app-dark mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free tool · no signup</p>
      <h1 className="page-title mt-3">Free running behind text generator</h1>
      <p className="mt-4 text-muted">
        Sets run over all the time — a removal takes longer than
        booked, the art gets detailed, the client before arrives
        late. The delay is not what damages the relationship;
        the ambush is. A client warned before she leaves home
        feels looked after and gets her time back, while a
        client who discovers the wait in your lobby is the one
        who leaves the bad review. Send the moment you know,
        give a concrete new arrival time instead of only a
        delay, apologize once — and past 30 minutes, offer the
        real choice: come later, or move the visit, reply 1 or
        2. Pick your delay and times below and get all three
        texts.
      </p>
      <div className="mt-8">
        <FreeRunningBehindTool />
      </div>
      <div className="mt-8">
        <ShareButton />
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold">Turn a slow day into loyalty, not bad reviews</h2>
        <p className="mt-2 text-sm text-muted">Reserve a 14-day free trial spot.</p>
        <div className="mt-4">
          <WaitlistForm vi={false} />
        </div>
      </div>
      <MoreFreeTools current="/free-running-behind-text-generator" />
    </main>
  );
}
