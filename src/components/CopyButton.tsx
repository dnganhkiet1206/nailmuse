"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { getCommonDictionary } from "@/lib/messages/common";

export default function CopyButton({
  text,
  label,
  className = "btn-secondary btn-sm",
  ariaLabel,
}: {
  text: string;
  label?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const { locale } = useLocale();
  const t = getCommonDictionary(locale);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  function flash(setter: (value: boolean) => void, ms: number) {
    setter(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setter(false), ms);
  }

  async function handleCopy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(area);
    }
    if (ok) {
      setFailed(false);
      flash(setCopied, 1800);
    } else {
      setCopied(false);
      flash(setFailed, 3000);
    }
  }

  return (
    <button type="button" onClick={handleCopy} className={className} aria-live="polite" aria-label={ariaLabel}>
      {copied ? (
        <span className="anim-pop"><CheckIcon className="h-3.5 w-3.5" /></span>
      ) : (
        <CopyIcon className="h-3.5 w-3.5" />
      )}
      {copied
        ? t.actions.copied
        : failed
          ? t.actions.copyFailed
          : (label ?? t.actions.copy)}
    </button>
  );
}
