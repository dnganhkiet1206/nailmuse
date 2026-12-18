import Link from "next/link";
import { BrandMark } from "@/components/AppShell";
import DemoButton from "@/components/DemoButton";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  CheckIcon,
  FolderIcon,
  HeartIcon,
  MegaphoneIcon,
  SparklesIcon,
  StarIcon,
} from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { PLANS } from "@/lib/plans";

const FEATURES = [
  {
    icon: CalendarIcon,
    title: "A week of posts in one sitting",
    body: "Ready-to-post captions, scroll-stopping hooks, hashtags, visual ideas and posting times — all built from your salon’s services and style.",
  },
  {
    icon: MegaphoneIcon,
    title: "Promos for slow days",
    body: "A friendly SMS, email, or Instagram DM for quiet Tuesdays — written in your voice, ready to send to clients who opted in.",
  },
  {
    icon: StarIcon,
    title: "Ask for Google reviews, nicely",
    body: "Short, warm review-request messages you can send happy clients after their appointment.",
  },
  {
    icon: HeartIcon,
    title: "Win back lapsed clients",
    body: "Send a gentle “we miss you” nudge to clients who haven’t been in for a while — no awkward hard sell.",
  },
  {
    icon: SparklesIcon,
    title: "A tone that sounds like you",
    body: "Warm and friendly, luxury and polished, fun and playful, or clean and minimal. Just pick your vibe.",
  },
  {
    icon: FolderIcon,
    title: "Everything saved in one library",
    body: "Copy to Instagram or TikTok in one tap, mark posts as used, and come back to your best ideas anytime.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Tell us about your salon",
    body: "Your services, specialties, city, booking link and the offer you want to promote. Takes two minutes.",
  },
  {
    n: "02",
    title: "Pick a goal",
    body: "More bookings, filling slow days, growing on social, winning clients back, or a holiday push.",
  },
  {
    n: "03",
    title: "Copy, post, book more clients",
    body: "Review your calendar, tweak anything, and paste straight into Instagram, TikTok, Google, or your booking app.",
  },
];

const FAQS = [
  {
    q: "Do I need to know anything about marketing?",
    a: "No. If you can tell us your salon name and what services you offer, NailMuse does the rest. Every caption is written to sound like a real salon owner — not an agency.",
  },
  {
    q: "Do I need to switch my booking software?",
    a: "No. Keep GlossGenius, Fresha, Vagaro, Booksy, StyleSeat, Square or whatever you already use. NailMuse doesn’t replace your booking system — it just writes the captions, promos and client messages you copy into it.",
  },
  {
    q: "Is this generic AI content or made for nail salons?",
    a: "Made for nail salons. Prompts, examples, hashtags and campaigns are built around manicures, pedicures, gel, Gel-X, nail art, slow weekdays, and the way US nail salons actually get booked.",
  },
  {
    q: "Can I edit the captions?",
    a: "Yes — everything is a draft for you to tweak. Copy what you love, ignore what you don’t, and mark posts as used once they’re live.",
  },
  {
    q: "Does it post to Instagram or TikTok automatically?",
    a: "Not yet. NailMuse focuses on writing great content fast, so you stay in control of what goes out. Auto-posting and scheduling are on the roadmap.",
  },
  {
    q: "What happens to my data?",
    a: "Your salon profile and saved content stay in your account. You can export everything as a JSON file or delete your account and data at any time from Settings.",
  },
];

function Logo() {
  return (
    <Link href="/" className="inline-flex">
      <BrandMark />
    </Link>
  );
}

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
            <a href="#features" className="transition hover:text-ink">
              Features
            </a>
            <a href="#how" className="transition hover:text-ink">
              How it works
            </a>
            <a href="#pricing" className="transition hover:text-ink">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/app" className="btn-primary btn-sm">
                Open app
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost btn-sm">
                  Log in
                </Link>
                <Link href="/signup" className="btn-primary btn-sm">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-blush blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 top-64 h-72 w-72 rounded-full bg-sand blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pb-28 lg:pt-24">
          <div>
            <span className="pill-rose">
              <SparklesIcon className="h-3.5 w-3.5" />
              Built for nail salons, not generic marketers
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              A week of nail salon posts,{" "}
              <span className="italic text-rose-dark">written for you</span>.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              NailMuse turns your salon details into a week of ready-to-post
              captions, promos, and client win-backs — without staring at a blank page. No
              marketing degree. No blank page.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="btn-primary px-6 py-3 text-base">
                Start free — no card needed
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <DemoButton label="Try the live demo" />
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <li className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-rose-dark" /> 7 free
                generations every month
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-rose-dark" /> Made for US nail
                salons
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-rose-dark" /> Setup in 2
                minutes
              </li>
            </ul>
          </div>

          {/* Hero preview */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative rounded-[2rem] border border-line bg-white/70 p-4 shadow-[0_24px_60px_-30px_rgba(71,35,58,0.45)] backdrop-blur sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
                    This week at
                  </p>
                  <p className="font-display text-2xl font-semibold">
                    Luxe Nails &amp; Spa
                  </p>
                </div>
                <span className="pill-plum">7 posts ready</span>
              </div>

              <div className="mt-5 space-y-3">
                <article className="rounded-2xl border border-line bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="pill-rose">Day 1 · Monday</span>
                    <span className="pill-plum">Instagram</span>
                    <span className="pill-plum">Reel</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug">
                    Your sign to book that fresh set 💅
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Luxe Nails &amp; Spa has openings this week — your next gel
                    manicure is waiting. Tap the link in bio to grab your spot
                    before the weekend fills up.
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-dark">
                    #nails #gelmanicure #nailinspo #austin
                  </p>
                </article>

                <div className="grid grid-cols-2 gap-3">
                  <article className="rotate-[-1.5deg] rounded-2xl border border-line bg-blush/60 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
                      SMS · Slow-day filler
                    </p>
                    <p className="mt-1.5 text-sm font-medium leading-snug">
                      “Open chairs Tuesday &amp; Wednesday — 20% off your first
                      visit.”
                    </p>
                  </article>
                  <article className="rotate-[1.5deg] rounded-2xl border border-line bg-white p-3.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-dark">
                      Review request ⭐
                    </p>
                    <p className="mt-1.5 text-sm font-medium leading-snug">
                      “Loved your nails? Would you leave us a quick Google
                      review?”
                    </p>
                  </article>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold shadow-lg sm:flex">
              <BoltIcon className="h-4 w-4 text-rose" />
              Ready to copy & post
            </div>
          </div>
        </div>
      </section>

      {/* Positioning strip */}
      <section className="border-t border-line bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2.5 px-4 py-5 text-center sm:flex-row sm:justify-center sm:gap-3 sm:px-6 sm:text-left">
          <span className="pill-rose shrink-0">No software switch needed</span>
          <p className="text-sm text-muted">
            Keep your booking software — GlossGenius, Fresha, Vagaro, Booksy,
            StyleSeat or Square. NailMuse just writes the posts, texts and
            emails you send.
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-line bg-white/60">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Everything you need to post consistently</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Marketing that fits between clients
            </h2>
            <p className="mt-4 text-muted">
              You didn’t open a nail salon to write captions at midnight.
              NailMuse handles the blank page so you can get back to the chair.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-rose-dark">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {feature.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            From blank page to a week of posts in three steps
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="relative rounded-2xl border border-line bg-white p-6"
            >
              <span aria-hidden="true" className="font-display text-4xl font-semibold text-rose/50">
                {step.n}
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {step.body}
              </p>
            </div>
          ))}
        </div>

        {/* Sample output */}
        <div className="mt-16 rounded-[2rem] bg-plum p-6 text-white sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blush">
                Sample output
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                What lands in your library
              </h3>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blush">
              From the demo workspace
            </span>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-5 text-ink">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill-rose">Day 2 · Tuesday</span>
                <span className="pill-plum">Instagram</span>
                <span className="pill-plum">Carousel</span>
              </div>
              <p className="mt-3 font-display text-lg font-semibold">
                Before vs. after: the reset your hands deserve
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                A little self-care goes a long way. Swipe through this week’s
                transformations at Luxe Nails &amp; Spa — from grown-out gels to
                glossy, healthy sets. Ready for your turn? Book at
                luxenails.example.com/book.
              </p>
              <p className="mt-3 text-xs font-medium text-rose-dark">
                Visual idea: carousel of 5 before/after pairs, hands only,
                natural window light.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 text-ink">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill-rose">Campaign</span>
                <span className="pill-plum">SMS</span>
                <span className="pill-plum">Slow-day filler</span>
              </div>
              <p className="mt-3 font-display text-lg font-semibold">
                Midweek openings
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Luxe Nails &amp; Spa: we have open chairs this Tuesday &amp;
                Wednesday — 20% off your first visit. Book:
                luxenails.example.com/book Reply STOP to opt out.
              </p>
              <p className="mt-3 text-xs font-medium text-rose-dark">
                Tip: send Monday morning so clients can plan their week around
                it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-line bg-white/60">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Simple pricing</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Cheaper than one missed appointment
            </h2>
            <p className="mt-4 text-muted">
              Start free. Upgrade when your calendar is full. Prices in USD.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-2xl border bg-white p-6 ${
                  plan.popular
                    ? "border-plum shadow-[0_18px_40px_-24px_rgba(71,35,58,0.5)]"
                    : "border-line"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-plum px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                    Best for weekly posting
                  </span>
                )}
                <h3 className="font-display text-2xl font-semibold">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-muted">{plan.blurb}</p>
                <p className="mt-5 font-display text-4xl font-semibold">
                  ${plan.price}
                  <span className="ml-1 text-sm font-normal text-muted">
                    / month
                  </span>
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-dark" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-7 w-full ${
                    plan.popular ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  {plan.id === "free"
                    ? "Start free"
                    : `Start free, upgrade to ${plan.name} anytime`}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-muted">
            Every account starts free — no card required. Paid plans bill
            monthly through Stripe and can be cancelled anytime from Settings;
            access continues until the end of the paid period. One generation
            is one content calendar (1–14 posts) or one campaign message.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="eyebrow">Questions</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Good to know
          </h2>
        </div>
        <div className="mt-10 space-y-3">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-line bg-white p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold">
                {faq.q}
                <span className="text-lg leading-none text-rose-dark transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-[2rem] bg-plum px-6 py-14 text-center text-white sm:px-10">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your next week of content is one click away
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-blush">
            Tell NailMuse about your salon, pick a goal, and start posting like
            you have a marketing team behind you.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="btn-rose px-6 py-3 text-base"
            >
              Create your free account
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <DemoButton
              label="Explore the demo"
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              errorClassName="text-xs text-blush"
            />
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:px-6">
          <Logo />
          <div className="flex flex-col gap-3 sm:items-end">
            <nav className="flex items-center gap-5 text-sm">
              <Link href="/privacy" className="transition hover:text-ink">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-ink">
                Terms
              </Link>
              <Link href="/login" className="transition hover:text-ink">
                Log in
              </Link>
            </nav>
            <p>
              © {new Date().getFullYear()} NailMuse. Made for nail salons in the
              US. Demo salons and examples are fictional.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
