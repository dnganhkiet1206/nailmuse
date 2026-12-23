"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One shared, lightweight motion system for the whole site (landing,
 * free tools, auth, comparison/SEO/legal pages and every app screen).
 *
 * - Scroll reveals run on IntersectionObserver, not CSS scroll-driven
 *   animations (`animation-timeline: view()`), which Safari does not
 *   support — on a MacBook the page simply never animated.
 * - Pages opt in with `.reveal`; common blocks (cards, forms, headings,
 *   FAQ rows) inside <main> are tagged automatically so every screen
 *   animates without per-page markup or a heavy animation library.
 * - Only transform/opacity transition (see globals.css), each element
 *   animates once and is unobserved, and a MutationObserver picks up
 *   client-rendered content (tab switches, generated results) in one
 *   rAF-batched scan. No infinite GPU work.
 * - Hidden state only applies once JS adds `.js-reveal`, so no-JS and
 *   prefers-reduced-motion always show content immediately.
 */
const AUTO_SELECTOR =
  "main .card, main form, main details, main h1, main h2, main table";

function collect(): HTMLElement[] {
  const explicit = Array.from(
    document.querySelectorAll<HTMLElement>(".reveal:not(.inview)"),
  );
  const auto = Array.from(
    document.querySelectorAll<HTMLElement>(AUTO_SELECTOR),
  ).filter((el) => {
    if (el.classList.contains("reveal") || el.classList.contains("inview")) {
      return false;
    }
    // Never hide chrome, dialogs, skeletons or hero choreography, and
    // never nest a reveal inside another reveal (double transform).
    if (
      el.closest(
        "header, footer, nav, [role='dialog'], .reveal, .hero-in, .skeleton, [data-no-reveal]",
      )
    ) {
      return false;
    }
    // A transformed ancestor would re-anchor fixed-position descendants
    // (dialogs/toasts) for the length of the transition.
    if (el.querySelector("[role='dialog'], .anim-backdrop, .anim-toast")) {
      return false;
    }
    return el.offsetHeight > 0 && el.offsetHeight <= window.innerHeight * 1.5;
  });
  // Outermost auto block wins; descendants ride along with it.
  const outermost = auto.filter(
    (el) => !auto.some((other) => other !== el && other.contains(el)),
  );
  outermost.forEach((el) => el.classList.add("reveal"));
  return [...explicit, ...outermost];
}

export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const updateSticky = () => {
      document
        .querySelectorAll(".sticky-cta")
        .forEach((el) =>
          el.classList.toggle("sticky-cta-visible", window.scrollY > 620),
        );
    };
    updateSticky();
    window.addEventListener("scroll", updateSticky, { passive: true });
    window.addEventListener("resize", updateSticky);
    const stopSticky = () => {
      window.removeEventListener("scroll", updateSticky);
      window.removeEventListener("resize", updateSticky);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      collect().forEach((el) => el.classList.add("inview"));
      return stopSticky;
    }
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const siblings = el.parentElement
            ? Array.from(el.parentElement.querySelectorAll(":scope > .reveal"))
            : [];
          const index = Math.max(0, siblings.indexOf(el));
          el.style.transitionDelay = `${Math.min(index, 5) * 90}ms`;
          el.classList.add("inview");
          window.setTimeout(() => {
            el.style.transitionDelay = "";
          }, 1250);
          io.unobserve(el);
        }
      },
      { threshold: 0, rootMargin: "0px 0px -4% 0px" },
    );
    const scan = () => collect().forEach((el) => io.observe(el));
    scan();

    // Client-rendered blocks (tab panels, AI results, dialogs closing
    // back to lists) join the same system; scans are rAF-batched and
    // class/style changes do not retrigger (childList only).
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      stopSticky();
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
