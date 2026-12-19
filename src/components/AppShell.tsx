"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import {
  CalendarIcon,
  CloseIcon,
  FolderIcon,
  LogOutIcon,
  MegaphoneIcon,
  MenuIcon,
  SettingsIcon,
  HomeIcon,
  LogoMark,
  StarIcon,
} from "./icons";
import { useFocusTrap } from "./useFocusTrap";
import { APP_STRINGS, LOCALE_COOKIE, type Locale } from "@/lib/i18n";

interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const NAV: NavItem[] = [
  { href: "/app", label: "Today", short: "Today", icon: HomeIcon },
  { href: "/app/create", label: "Create", short: "Create", icon: CalendarIcon },
  { href: "/app/campaigns", label: "Campaigns", short: "Campaigns", icon: MegaphoneIcon },
  { href: "/app/reviews", label: "Reviews", short: "Reviews", icon: StarIcon },
  { href: "/app/rebook", label: "Rebook", short: "Rebook", icon: FolderIcon },
  { href: "/app/library", label: "Library", short: "Library", icon: FolderIcon },
  { href: "/app/settings", label: "Settings", short: "Settings", icon: SettingsIcon },
];

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
          light
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-plum text-white ring-1 ring-gold/40"
        }`}
      >
        <LogoMark className="h-7 w-7" />
      </span>
      <span
        className={`text-[21px] font-semibold leading-none tracking-tight ${
          light ? "text-white" : "text-ink"
        }`}
      >
        Polisha
        <span className="ml-1.5 align-middle text-[13px] font-bold tracking-[0.18em] text-gold">
          AI
        </span>
      </span>
    </span>
  );
}

function SidebarContent({
  pathname,
  salonName,
  email,
  planLabel,
  isDemo,
  loggingOut,
  locale,
  onLocale,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  salonName: string;
  email: string;
  planLabel: string;
  isDemo: boolean;
  loggingOut: boolean;
  locale: Locale;
  onLocale: (locale: Locale) => void;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const s = APP_STRINGS[locale];
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Link href="/app" onClick={onNavigate} className="inline-flex">
          <BrandMark />
        </Link>
        <p className="mt-4 truncate text-sm font-semibold text-ink">
          {salonName || "Your salon"}
        </p>
        <p className="meta-line mt-1">
          {planLabel} plan{isDemo ? ` · ${s.demoWorkspace}` : ""}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item, index) => {
          const active =
            item.href === "/app"
              ? pathname === "/app"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-plum text-white shadow-sm"
                  : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {s.nav[index]}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-5 py-4">
        <p className="truncate text-xs text-muted" title={isDemo ? undefined : email}>
          {isDemo ? s.demoWorkspace : email}
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm" aria-label={s.language}>
          {(["en", "vi"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onLocale(option)}
              aria-pressed={locale === option}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                locale === option
                  ? "bg-plum text-white"
                  : "text-muted hover:bg-sand hover:text-ink"
              }`}
            >
              {option === "en" ? "EN" : "VI"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-rose-dark disabled:opacity-50"
        >
          <LogOutIcon className="h-4 w-4" />
          {loggingOut ? s.loggingOut : s.logOut}
        </button>
      </div>
    </div>
  );
}

export default function AppShell({
  children,
  email,
  planLabel,
  salonName,
  isDemo,
  needsVerification = false,
  initialLocale = "en",
}: {
  children: ReactNode;
  email: string;
  planLabel: string;
  salonName: string;
  isDemo: boolean;
  needsVerification?: boolean;
  initialLocale?: Locale;
}) {
  const [verifyState, setVerifyState] = useState<"idle" | "sending" | "sent">(
    "idle",
  );
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const s = APP_STRINGS[locale];

  function handleLocale(next: Locale) {
    setLocale(next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }
  const menuRef = useFocusTrap<HTMLDivElement>(menuOpen);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Even if the request fails, send the user back to the landing page.
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <aside className="print:hidden fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-white/80 backdrop-blur lg:block">
        <SidebarContent
          pathname={pathname}
          salonName={salonName}
          email={email}
          planLabel={planLabel}
          isDemo={isDemo}
          loggingOut={loggingOut}
          locale={locale}
          onLocale={handleLocale}
          onLogout={handleLogout}
        />
      </aside>

      <div className="print:hidden sticky top-0 z-20 flex items-center justify-between border-b border-line bg-cream/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/app" className="inline-flex">
          <BrandMark />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={menuRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              autoFocus
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-sand"
              aria-label="Close menu"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
            <SidebarContent
              pathname={pathname}
              salonName={salonName}
              email={email}
              planLabel={planLabel}
              isDemo={isDemo}
              loggingOut={loggingOut}
              locale={locale}
              onLocale={handleLocale}
              onNavigate={() => setMenuOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-64 print:pl-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:py-10 print:max-w-none print:p-0"
        >
          {isDemo && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-plum">
                <span className="font-semibold">{s.demoBanner}</span>{" "}
                {s.demoBannerBody}
              </p>
              <Link href="/signup" className="btn-primary btn-sm shrink-0">
                {s.createFreeAccount}
              </Link>
            </div>
          )}
          {needsVerification && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/50 bg-sand/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink">
                <span className="font-semibold">Verify your email</span> to
                unlock live AI writing. We sent a link to {email} — drafts
                use templates until then.
              </p>
              <button
                type="button"
                disabled={verifyState !== "idle"}
                onClick={async () => {
                  setVerifyState("sending");
                  const res = await fetch("/api/auth/resend-verification", {
                    method: "POST",
                  }).catch(() => null);
                  setVerifyState(res?.ok ? "sent" : "idle");
                }}
                className="btn-secondary btn-sm shrink-0"
              >
                {verifyState === "sent"
                  ? "Link sent"
                  : verifyState === "sending"
                    ? "Sending…"
                    : "Resend link"}
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Bottom nav: thumb-reachable between clients on a phone. */}
      <nav
        aria-label="Primary"
        className="print:hidden fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="grid grid-cols-6">
          {NAV.slice(0, 6).map((item, index) => {
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[10px] font-medium transition active:scale-95 ${
                    active ? "text-rose-dark" : "text-muted"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {s.navShort[index]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
