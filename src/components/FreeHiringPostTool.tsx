"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  HIRING_CHANNELS,
  buildHiringPosts,
  type HiringChannel,
} from "@/lib/hiringPostTexts";

export default function FreeHiringPostTool() {
  const [salon, setSalon] = useState("");
  const [city, setCity] = useState("");
  const [skills, setSkills] = useState("");
  const [pay, setPay] = useState("");
  const [schedule, setSchedule] = useState("");
  const [perks, setPerks] = useState("");
  const [contact, setContact] = useState("");
  const [channel, setChannel] = useState<HiringChannel>("facebook-group");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildHiringPosts({
        salon,
        city,
        skills,
        pay,
        schedule,
        perks,
        contact,
        channel,
        seed,
      }),
    [salon, city, skills, pay, schedule, perks, contact, channel, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="skills" hint="Skills needed (e.g. acrylic, gel-X, pedicure)" value={skills} onChange={setSkills} className="sm:col-span-2" />
        <ChoiceChips field="pay" hint="Pay, your words (e.g. 6/4 split, keep 100% tips)" value={pay} onChange={setPay} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="schedule" hint="Schedule (e.g. full-time Tue–Sat)" value={schedule} onChange={setSchedule} className="sm:col-span-2" />
          <ChoiceChips field="perks" hint="True perks (e.g. busy salon, fair turns, supplies provided)" value={perks} onChange={setPerks} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="City, state (e.g. Houston, TX)" value={city} maxLength={60}
          onChange={(e) => setCity(e.target.value)} aria-label="City and state" />
          <input className="input sm:col-span-2" placeholder="One way to apply — a phone number you actually answer" value={contact} maxLength={80}
          onChange={(e) => setContact(e.target.value)} aria-label="How to apply" />
          </div>
        </details>
      </div>
      {!pay.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: posts with real pay numbers get replies — &ldquo;competitive
          pay&rdquo; with no numbers reads as bad pay, and good techs scroll
          past. Add your split or range above.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Where will you post it?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Where will you post it">
        {HIRING_CHANNELS.map((c) => (
          <button key={c.value} type="button" aria-pressed={channel === c.value}
            onClick={() => setChannel(c.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              channel === c.value ? "border-plum bg-plum text-white" : "border-line bg-white"
            }`}>
            {c.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle posts
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${channel}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <p className="meta-line mt-3">{text.length} characters</p>
            <CopyButton text={text} label="Copy post" className="btn-primary min-h-12 mt-4 w-full sm:w-auto" />
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How hiring actually works: a good post answers five things in its
        first lines — skills needed, pay with real numbers, schedule, city,
        and one way to apply. Post the Vietnamese version in the Facebook
        groups techs actually read, the full version on job boards, and the
        short one on Instagram and your window. Add 2–4 real photos of your
        salon, answer the phone or call back the same day, and check the
        license on your state board site before a trial day. Never state a
        preference for age, gender, nationality or looks in a job ad — it is
        illegal, and skill plus license is what fills the chair. Some states
        require a pay range in the post itself; check your state&apos;s rule.
      </p>
      <p className="mt-4 text-sm text-muted">
        Found your tech? Polisha introduces her to your clients and fills her
        book — new-tech spotlight, rebook reminders and the whole week of
        posts.{" "}
        <Link href={freeToolSignupHref("hiring", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
