"use client";

import { useState } from "react";
import { CheckIcon, SendIcon } from "./icons";

export default function ShareButton({ label = "Share with a salon owner" }: { label?: string }) {
  const [done, setDone] = useState(false);
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setDone(true);
      }
    } catch {
      /* user cancelled */
    }
  }
  return (
    <button type="button" onClick={share} className="btn-secondary min-h-12">
      {done ? (<><CheckIcon className="h-4 w-4" /> Link copied</>) : (<><SendIcon className="h-4 w-4" /> {label}</>)}
    </button>
  );
}
