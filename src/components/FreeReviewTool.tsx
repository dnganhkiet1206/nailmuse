"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import { StarIcon } from "@/components/icons";

function replies(salon: string, stars: number, seed: number): string[] {
  const name = salon.trim() || "our salon";
  const banks: Record<string, string[]> = {
    good: [
      `Thank you so much for the kind words! Everyone at ${name} loved having you in. We can't wait to see you again for your next set 💅`,
      `You just made our day — thank you! At ${name} we work hard to make every visit relaxing and beautiful. See you soon!`,
      `Thank you for trusting ${name} with your nails! Your support means the world to our small team. Book your next visit anytime.`,
    ],
    mid: [
      `Thank you for your honest feedback. We're glad parts of your visit went well, and we're working on the rest. We'd love another chance to wow you at ${name}.`,
      `Thanks for taking the time to review us. Your notes help ${name} get better — please mention this reply next visit so we can make it right.`,
      `We appreciate you coming in and telling us how we did. At ${name}, every review helps us improve. Hope to see you again soon.`,
    ],
    bad: [
      `We're truly sorry your visit didn't meet expectations. That's not the experience we want at ${name}. Please contact us directly so we can make it right.`,
      `Thank you for telling us — and we're sorry. We take this seriously at ${name} and would appreciate a chance to fix it. Please call or message us.`,
      `We apologize for falling short. Your feedback has been shared with our team at ${name}, and we'd welcome the opportunity to earn back your trust.`,
    ],
  };
  const bank = stars >= 4 ? banks.good : stars === 3 ? banks.mid : banks.bad;
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}

export default function FreeReviewTool() {
  const [salon, setSalon] = useState("");
  const [stars, setStars] = useState(5);
  const [seed, setSeed] = useState(0);
  const results = useMemo(() => replies(salon, stars, seed), [salon, stars, seed]);


  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-1 sm:col-span-2" role="group" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-pressed={stars === n}
              onClick={() => setStars(n)}
              className={`min-h-12 flex-1 rounded-xl border text-lg font-bold transition active:scale-[0.97] ${
                stars === n ? "border-plum bg-plum text-white" : "border-line bg-white"
              }`}>
              <span className="inline-flex items-center gap-1">{n}<StarIcon className="h-4 w-4" /></span>
            </button>
          ))}
        </div>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          </div>
        </details>
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle replies
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${stars}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <CopyButton text={text} label="Copy reply" className="btn-primary min-h-12 mt-4 w-full sm:w-auto" />
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted">
        Want replies written from the actual review text, plus a kit to get more
        5-star reviews?{" "}
        <Link href={freeToolSignupHref("review", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
