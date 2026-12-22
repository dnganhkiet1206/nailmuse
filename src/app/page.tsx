import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/AppShell";
import DemoButton from "@/components/DemoButton";
import HtmlLang from "@/components/HtmlLang";
import LandingLocaleSwitch from "@/components/LandingLocaleSwitch";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  FolderIcon,
  HeartIcon,
  MegaphoneIcon,
  SparklesIcon,
  StarIcon,
} from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { getLandingDictionary } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/locale.server";
import { PLANS } from "@/lib/plans";
import WaitlistForm from "@/components/WaitlistForm";
import { buildLandingJsonLd, jsonLdScript } from "@/lib/structured-data";

const FEATURE_ICONS = [
  CalendarIcon,
  MegaphoneIcon,
  StarIcon,
  HeartIcon,
  SparklesIcon,
  FolderIcon,
];

function Logo() {
  return (
    <Link href="/" className="inline-flex">
      <BrandMark light />
    </Link>
  );
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const locale = await getRequestLocale(
    typeof params.lang === "string" ? params.lang : null,
  );
  const t = getLandingDictionary(locale);
  return {
    title: { absolute: t.meta.title },
    description: t.meta.description,
    alternates: {
      canonical: locale === "vi" ? "/?lang=vi" : "/",
      languages: { en: "/", vi: "/?lang=vi", "x-default": "/" },
    },
    openGraph: {
      locale: locale === "vi" ? "vi_VN" : "en_US",
      title: t.meta.title,
      description: t.meta.description,
      url: locale === "vi" ? "/?lang=vi" : "/",
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.title,
      description: t.meta.description,
    },
  };
}

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const locale = await getRequestLocale(
    typeof params.lang === "string" ? params.lang : null,
  );
  const t = getLandingDictionary(locale);

  return (
    <div className="min-h-dvh bg-plum text-ink">
      <HtmlLang lang={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            buildLandingJsonLd(locale, t.faq.items, t.meta.description),
          ),
        }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.nav.skipToContent}
      </a>
      <header className="sticky top-3 z-40 px-3 text-white sm:top-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-white/10 bg-plum/80 py-2 pl-4 pr-2 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:pl-5">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
            <a href="#features" className="transition hover:text-white">
              {t.nav.features}
            </a>
            <a href="#how" className="transition hover:text-white">
              {t.nav.how}
            </a>
            <a href="#pricing" className="transition hover:text-white">
              {t.nav.pricing}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <LandingLocaleSwitch locale={locale} />
            {user ? (
              <Link href="/app" className="btn-primary btn-sm bg-gold text-plum hover:bg-white">
                {t.nav.openApp}
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost btn-sm hidden text-white/70 hover:bg-white/10 hover:text-white sm:inline-flex">
                  {t.nav.logIn}
                </Link>
                <Link href="/signup" className="btn-primary btn-sm bg-gold text-plum hover:bg-white">
                  {t.nav.startFree}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
      {/* Hero */}
      <section className="noir-rays relative overflow-hidden text-white">
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-14 pt-8 sm:px-6 lg:min-h-[88dvh] lg:grid-cols-12 lg:items-center lg:pb-24 lg:pt-16">
          <div className="relative z-10 lg:col-span-7">
            <h1 className="font-display text-[3.35rem] font-semibold leading-[0.95] tracking-[-0.03em] sm:text-7xl lg:text-[6rem]">
              {t.hero.titleLead}{" "}
              <span className="text-gold">{t.hero.titleAccent}</span>.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75 sm:mt-6 sm:text-lg">
              {t.hero.body}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row">
              <Link href="/signup" className="btn-primary btn-shine bg-gold px-6 py-3 text-base text-plum hover:bg-white">
                {t.hero.cta}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <DemoButton label={t.hero.demo} />
            </div>
            <ul className="mt-5 flex flex-wrap gap-2 text-[13px] text-white/80">
              {t.hero.bullets.map((bullet) => (
                <li key={bullet} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                  <CheckIcon className="h-4 w-4 text-gold" /> {bullet}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual: salon photo with this week's posts card */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:-ml-24 lg:max-w-none">
            <span aria-hidden="true" className="absolute -left-10 top-24 hidden -rotate-90 font-display text-sm italic tracking-[0.35em] text-gold/80 lg:block">
              LACQUER · LIGHT · CLIENTS
            </span>
            <div className="overflow-hidden rounded-t-[10rem] rounded-b-2xl border border-gold/40 shadow-[0_32px_64px_-32px_rgba(23,19,16,0.55)]">
              <Image
                src="/images/salon-hero.webp"
                alt={t.hero.heroAlt}
                width={1792}
                height={1344}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="hero-photo aspect-[16/11] w-full object-cover sm:aspect-[4/3]"
              />
            </div>
            <div className="relative mx-4 -mt-20 -rotate-1 rounded-2xl border border-gold/50 bg-white p-5 text-ink shadow-[0_32px_56px_-24px_rgba(0,0,0,0.65)] transition duration-300 ease-[var(--ease-out)] hover:rotate-0 sm:mx-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="meta-line">{t.hero.cardMeta}</p>
                  <p className="font-display text-xl font-semibold">
                    Luxe Nails &amp; Spa
                  </p>
                </div>
                <span className="pill-plum shrink-0">{t.hero.cardPill}</span>
              </div>
              <article className="mt-4 border-t border-line pt-4">
                <p className="meta-line">Day 1 · Monday · Instagram · Reel</p>
                <p className="mt-1.5 font-semibold leading-snug">
                  Your sign to book that fresh set
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Openings this week — your next gel manicure is waiting. Tap
                  the link in bio before the weekend fills up.
                </p>
                <p className="mt-1.5 text-xs font-medium text-rose-dark">
                  #nails #gelmanicure #nailinspo #austin
                </p>
              </article>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
                <div>
                  <p className="meta-line">SMS · Slow-day filler</p>
                  <p className="mt-1 text-sm font-medium leading-snug">
                    “Open chairs Tuesday &amp; Wednesday — 20% off your first
                    visit.”
                  </p>
                </div>
                <div>
                  <p className="meta-line">Review request</p>
                  <p className="mt-1 text-sm font-medium leading-snug">
                    “Loved your nails? Would you leave us a quick Google
                    review?”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-gold/30 bg-plum py-3 text-white" aria-hidden="true">
        <div className="marquee-track flex w-max gap-8 whitespace-nowrap font-display text-lg">
          {Array.from({ length: 2 }).map((_, half) => (
            <span key={half} className="flex gap-8">
              {["Fill empty chairs", "Bring clients back", "Photo → caption", "Google reviews", "First-visit follow-up", "Seasonal posts"].map((word) => (
                <span key={word} className="flex items-center gap-8">
                  {word} <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Positioning strip */}
      <section className="border-t border-line bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2.5 px-4 py-5 text-center sm:flex-row sm:justify-center sm:gap-3 sm:px-6 sm:text-left">
          <span className="pill-rose shrink-0">{t.strip.pill}</span>
          <p className="text-sm text-muted">
            {t.strip.body}
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="noir-rays text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl">
              {t.features.title}
            </h2>
            <p className="mt-4 text-white/70">
              {t.features.body}
            </p>
          </div>
          <div className="mt-10 grid gap-x-12 sm:grid-cols-2">
            {t.features.items.map((feature, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <div
                  key={feature.title}
                  className="reveal flex gap-4 border-t border-white/15 py-7"
                >
                  <span className="mt-0.5 shrink-0 text-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/70">
                      {feature.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl">
            {t.how.title}
          </h2>
        </div>
        <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:overflow-visible">
          {t.how.steps.map((step, i) => (
            <div
              key={step.title}
              className="reveal relative w-[82%] shrink-0 snap-start rounded-3xl border border-line bg-white p-7 md:w-auto md:[&:nth-child(2)]:translate-y-8"
            >
              <h3 className="text-lg font-semibold">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {step.body}
              </p>
            </div>
          ))}
        </div>

        <div className="reveal mt-16 rounded-[2rem] bg-plum p-6 text-white sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                {t.sample.title}
              </h3>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blush">
              {t.sample.pill}
            </span>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative min-h-64 overflow-hidden rounded-2xl">
              <Image
                src="/images/manicure.webp"
                loading="lazy"
                alt={t.sample.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="grid gap-4">
            <div className="rounded-2xl bg-white p-5 text-ink">
              <p className="meta-line">Day 2 · Tuesday · Instagram · Carousel</p>
              <p className="mt-2 font-semibold">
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
              <p className="meta-line">Campaign · SMS · Slow-day filler</p>
              <p className="mt-2 font-semibold">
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
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-line bg-white/60">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl">
              {t.pricing.title}
            </h2>
            <p className="mt-4 text-muted">
              {t.pricing.body}
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-2xl border p-6 ${
                  plan.popular
                    ? "border-plum bg-plum text-white shadow-[0_24px_48px_-24px_rgba(71,35,58,0.6)] md:-my-4 md:py-10"
                    : "border-line bg-white"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-plum">
                    {t.pricing.popular}
                  </span>
                )}
                <h3 className="font-display text-2xl font-semibold">
                  {plan.name}
                </h3>
                <p className={`mt-1 text-sm ${plan.popular ? "text-blush" : "text-muted"}`}>{t.pricing.plans[plan.id]?.blurb ?? plan.blurb}</p>
                <p className="mt-5 font-display text-4xl font-semibold">
                  ${plan.price}
                  <span className={`ml-1 text-sm font-normal ${plan.popular ? "text-blush" : "text-muted"}`}>
                    {t.pricing.perMonth}
                  </span>
                </p>
                {plan.price > 0 && (
                  <p className={`mt-2 text-sm font-semibold ${plan.popular ? "text-gold" : "text-rose-dark"}`}>
                    {locale === "vi"
                      ? "Dùng thử miễn phí 14 ngày · hủy bất cứ lúc nào"
                      : "14-day free trial · cancel anytime"}
                  </p>
                )}
                <ul className="mt-6 space-y-2.5 text-sm">
                  {(t.pricing.plans[plan.id]?.features ?? plan.features).map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckIcon className={`mt-0.5 h-4 w-4 shrink-0 ${plan.popular ? "text-gold" : "text-rose-dark"}`} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-7 w-full ${
                    plan.popular
                      ? "btn bg-white text-plum hover:bg-blush"
                      : "btn-secondary"
                  }`}
                >
                  {plan.id === "free"
                    ? t.pricing.startFree
                    : t.pricing.upgradeAnytime(plan.name)}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-muted">
            {t.pricing.footnote}
          </p>
        </div>
      </section>

      {/* Free tools: internal links + lead magnets */}
      <section className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/free-nail-caption-generator", en: "Free caption generator", vi: "Tạo caption miễn phí" },
            { href: "/free-google-review-reply-generator", en: "Free review replies", vi: "Trả lời review miễn phí" },
            { href: "/empty-chair-calculator", en: "Empty chair calculator", vi: "Tính tiền ghế trống" },
          ].map((tool) => (
            <Link key={tool.href} href={tool.href}
              className="card block p-5 text-center font-bold transition hover:border-rose active:scale-[0.99]">
              {locale === "vi" ? tool.vi : tool.en}
            </Link>
          ))}
        </div>
      </section>

      {/* Waitlist: capture trial demand before launch */}
      <section className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {locale === "vi"
              ? "Đợt dùng thử cho tiệm nail sắp mở"
              : "Trial spots for nail salons are opening soon"}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {locale === "vi"
              ? "Để lại email, tụi mình mời theo thứ tự ghi danh. Dùng thử 14 ngày, không trừ tiền trước."
              : "Leave your email and we invite salons in order. 14-day free trial, no charge up front."}
          </p>
          <div className="mt-5">
            <WaitlistForm vi={locale === "vi"} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl">
            {t.faq.title}
          </h2>
        </div>
        <div className="mt-10 border-t border-line">
          {t.faq.items.map((faq) => (
            <details
              key={faq.q}
              className="group border-b border-line py-5"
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
        <div className="noir-rays rounded-[2rem] px-6 py-20 text-center text-white sm:px-10">
          <h2 className="mx-auto max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            {t.finalCta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-blush">
            {t.finalCta.body}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="btn-rose px-6 py-3 text-base"
            >
              {t.finalCta.cta}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <DemoButton
              label={t.finalCta.demo}
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              errorClassName="text-xs text-blush"
            />
          </div>
        </div>
      </section>
      </main>

      {/* Sticky mobile CTA: one thumb, one tap, always reachable */}
      <div className="sticky-cta fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-[1.75rem] bg-plum/95 p-2 shadow-[0_20px_40px_-16px_rgba(22,13,18,0.65)] backdrop-blur sm:hidden">
        <Link href="/signup" className="btn-primary min-h-14 w-full rounded-full bg-gold text-base text-plum hover:bg-white">
          {locale === "vi" ? "Dùng thử miễn phí 14 ngày" : "Start 14-day free trial"}
        </Link>
      </div>

      <footer className="noir-rays overflow-hidden pb-24 text-white sm:pb-0">
        <p aria-hidden="true" className="select-none whitespace-nowrap px-4 pt-10 font-display text-[18vw] font-semibold leading-[0.8] tracking-[-0.03em] text-white/10">
          Polisha
        </p>
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-white/70 sm:flex-row sm:items-center sm:px-6">
          <Logo />
          <div className="flex flex-col gap-3 sm:items-end">
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
              <Link href="/privacy" className="transition hover:text-white">
                {t.footer.privacy}
              </Link>
              <Link href="/terms" className="transition hover:text-white">
                {t.footer.terms}
              </Link>
              <Link href="/free-tools" className="transition hover:text-white">
                {locale === "vi" ? "Công cụ miễn phí" : "Free tools"}
              </Link>
              <Link href="/free-nail-caption-generator" className="transition hover:text-white">
                {locale === "vi" ? "Caption miễn phí" : "Free captions"}
              </Link>
              <Link href="/empty-chair-calculator" className="transition hover:text-white">
                {locale === "vi" ? "Tính ghế trống" : "Chair calculator"}
              </Link>
              <Link href="/login" className="transition hover:text-white">
                {t.nav.logIn}
              </Link>
            </nav>
            <p>
              © {new Date().getFullYear()} Polisha AI. {t.footer.note}{" "}
              <a href="#main-content" className="underline underline-offset-4 hover:text-white">
                {locale === "vi" ? "Lên đầu trang" : "Back to top"}
              </a>{" "}
              ·{" "}
              <Link href="/?lang=vi" className="underline underline-offset-4 hover:text-white">
                Bản tiếng Việt
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
