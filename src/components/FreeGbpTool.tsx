"use client";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import { GBP_GOALS, buildGbpPosts, gbpCta, type GbpGoal } from "@/lib/gbpPosts";

export default function FreeGbpTool() {
  const [salon, setSalon] = useState("");
  const [city, setCity] = useState("");
  const [service, setService] = useState("");
  const [goal, setGoal] = useState<GbpGoal>("open-slots");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () => buildGbpPosts({ salon, city, service, goal, seed }),
    [salon, city, service, goal, seed],
  );

  async function copy(text: string, i: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
    } catch {
      setCopied(-1);
    }
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="City, ST (e.g. Austin, TX)" value={city} maxLength={40}
          onChange={(e) => setCity(e.target.value)} aria-label="City" />
        <input className="input" placeholder="Service (e.g. Gel-X sets)" value={service} maxLength={60}
          onChange={(e) => setService(e.target.value)} aria-label="Service" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Post goal">
        {GBP_GOALS.map((g) => (
          <button key={g.value} type="button" aria-pressed={goal === g.value}
            onClick={() => setGoal(g.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              goal === g.value ? "border-plum bg-plum text-white" : "border-line bg-white"
            }`}>
            {g.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle posts
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${goal}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <p className="meta-line mt-3">
              {text.length} characters · Suggested Google button: {gbpCta(goal)}
            </p>
            <button type="button" className="btn-primary min-h-12 mt-4 w-full sm:w-auto"
              onClick={() => copy(text, i)}>
              {copied === i ? (<><CheckIcon className="h-4 w-4" /> Copied</>) : "Copy post"}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How to post: open Google Maps or Search, find your salon, tap
        “Add update”, paste the post, add a real photo of your work, and pick
        the {gbpCta(goal)} button. One fresh post a week keeps your profile
        looking alive to nearby clients.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want a whole week of Google, Instagram and Facebook posts written for
        your salon?{" "}
        <Link href={freeToolSignupHref("gbp", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
