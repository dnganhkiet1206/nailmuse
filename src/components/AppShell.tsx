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
  UsersIcon,
} from "./icons";
import { useFocusTrap } from "./useFocusTrap";
import LocaleSwitch from "./LocaleSwitch";
import { useLocale } from "./LocaleProvider";
import { getShellDictionary } from "@/lib/messages/shell";

interface NavItem {
  href: string;
  key: "overview" | "contentCalendar" | "campaigns" | "reviewReplies" | "rebook" | "library" | "salonSettings";
  shortKey: "home" | "posts" | "campaigns" | "reviews" | "rebook" | "library" | "settings";
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const NAV: NavItem[] = [
  { href: "/app", key: "overview", shortKey: "home", icon: HomeIcon },
  { href: "/app/create", key: "contentCalendar", shortKey: "posts", icon: CalendarIcon },
  { href: "/app/campaigns", key: "campaigns", shortKey: "campaigns", icon: MegaphoneIcon },
  { href: "/app/reviews", key: "reviewReplies", shortKey: "reviews", icon: StarIcon },
  { href: "/app/rebook", key: "rebook", shortKey: "rebook", icon: UsersIcon },
  { href: "/app/library", key: "library", shortKey: "library", icon: FolderIcon },
  { href: "/app/settings", key: "salonSettings", shortKey: "settings", icon: SettingsIcon },
];

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-full shadow-[0_10px_24px_-10px_rgba(201,164,92,0.65)] ${
          light
            ? "bg-gradient-to-b from-white/20 to-white/5 text-white ring-1 ring-gold/50"
            : "bg-plum text-white ring-1 ring-gold/50"
        }`}
      >
        <LogoMark className="h-7 w-7" />
      </span>
      <span
        className={`font-display text-[26px] font-semibold leading-none tracking-[-0.01em] ${
          light ? "text-white" : "text-ink"
        }`}
      >
        Polisha
        <span
          className={`ml-2 align-middle font-sans text-[11px] font-bold tracking-[0.28em] ${
            light ? "text-gold" : "text-rose-dark"
          }`}
        >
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
  onNavigate,
  onLogout,
}: {
  pathname: string;
  salonName: string;
  email: string;
  planLabel: string;
  isDemo: boolean;
  loggingOut: boolean;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const { locale } = useLocale();
  const t = getShellDictionary(locale);
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Link href="/app" onClick={onNavigate} className="inline-flex">
          <BrandMark light />
        </Link>
        <p className="mt-4 truncate text-sm font-semibold text-white">
          {salonName || t.yourSalon}
        </p>
        <p className="meta-line mt-1">
          {t.planSuffix(planLabel)}
          {isDemo ? ` · ${t.demoWorkspace}` : ""}
        </p>
        <div className="mt-3">
          <LocaleSwitch />
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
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
                  ? "bg-gold text-plum shadow-sm"
                  : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {t.nav[item.key]}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <p className="truncate text-xs text-white/60" title={email}>
          {email}
        </p>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-white/65 transition hover:text-gold disabled:opacity-50"
        >
          <LogOutIcon className="h-4 w-4" />
          {loggingOut ? t.loggingOut : t.logOut}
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
}: {
  children: ReactNode;
  email: string;
  planLabel: string;
  salonName: string;
  isDemo: boolean;
  needsVerification?: boolean;
}) {
  const [verifyState, setVerifyState] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { locale } = useLocale();
  const t = getShellDictionary(locale);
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
    <div className="app-dark min-h-dvh lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.skipToContent}
      </a>
      <aside className="print:hidden fixed inset-y-0 left-0 z-30 hidden w-64 overflow-y-auto border-r border-white/10 bg-plum text-white lg:block">
        <SidebarContent
          pathname={pathname}
          salonName={salonName}
          email={email}
          planLabel={planLabel}
          isDemo={isDemo}
          loggingOut={loggingOut}
          onLogout={handleLogout}
        />
      </aside>

      <div className="print:hidden sticky top-0 z-20 flex items-center justify-between border-b border-line bg-plum/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/app" className="inline-flex">
          <BrandMark light />
        </Link>
        <div className="flex items-center gap-3">
          <LocaleSwitch />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink"
            aria-label={t.openMenu}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label={t.closeMenu}
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={menuRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={t.navigationMenu}
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-plum text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              autoFocus
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
              aria-label={t.closeMenu}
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
              onNavigate={() => setMenuOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-64 print:pl-0">
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:py-10 print:max-w-none print:p-0"
        >
          {isDemo && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose/30 bg-blush/50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink">
                <span className="font-semibold">{t.demoBanner.lead}</span>{" "}
                {t.demoBanner.rest}
              </p>
              <Link href="/signup" className="btn-primary btn-sm shrink-0">
                {t.demoBanner.cta}
              </Link>
            </div>
          )}
          {needsVerification && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/50 bg-sand/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-ink">
                <span className="font-semibold">{t.verifyBanner.lead}</span>
                {t.verifyBanner.rest(email)}
              </p>
              {verifyState === "error" && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-dark">
                  {t.verifyBanner.failed}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={verifyState === "sending"}
              onClick={async () => {
                setVerifyState("sending");
                const res = await fetch("/api/auth/resend-verification", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ locale }),
                }).catch(() => null);
                setVerifyState(res?.ok ? "sent" : "error");
              }}
              className="btn-secondary btn-sm shrink-0"
            >
              {verifyState === "sent"
                ? t.verifyBanner.sent
                : verifyState === "sending"
                  ? t.verifyBanner.sending
                  : t.verifyBanner.resend}
            </button>
            </div>
          )}
          <div key={pathname} className="anim-panel">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom nav: thumb-reachable between clients on a phone. */}
      <nav
        aria-label={t.navPrimary}
        className="print:hidden fixed inset-x-1 min-[360px]:inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-[1.75rem] bg-plum/95 shadow-[0_20px_40px_-16px_rgba(22,13,18,0.6)] backdrop-blur lg:hidden"
      >
        <ul className="grid grid-cols-7">
          {NAV.map((item) => {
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
                  className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0 py-2.5 text-center text-[9px] min-[360px]:px-0.5 min-[360px]:text-[10px] font-semibold leading-none tracking-tight transition active:scale-95 ${
                    active ? "text-gold" : "text-white/60"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="w-full truncate">{t.navShort[item.shortKey]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
