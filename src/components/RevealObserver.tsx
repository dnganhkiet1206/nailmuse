"use client";

import { useEffect } from "react";

/**
 * Scroll reveals that work in Safari too. The previous implementation used
 * CSS scroll-driven animations (`animation-timeline: view()`), which Safari
 * does not support — on a MacBook the page simply never animated. This
 * observer adds `.inview` as each `.reveal` enters, with a small stagger
 * among siblings so groups cascade instead of popping together.
 */
export default function RevealObserver() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!els.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("inview"));
      return;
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
          io.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
