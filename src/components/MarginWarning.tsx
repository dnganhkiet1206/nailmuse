"use client";

import { useEffect, useState } from "react";
import { perkMarginWarning } from "@/lib/januaryRescue";

/** Shared owner-absorbs-discount warning for every offer/perk field. */
export default function MarginWarning({
  value,
  locale,
}: {
  value: string;
  locale: string;
}) {
  const [ticket, setTicket] = useState(60);
  const [techPercent, setTechPercent] = useState(60);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("polisha-margin") || "{}") as {
        ticket?: number;
        splitId?: string;
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved.ticket && saved.ticket > 0) setTicket(saved.ticket);
      if (saved.splitId === "50/50") setTechPercent(50);
      if (saved.splitId === "62/38") setTechPercent(62);
    } catch {
      // Defaults stand.
    }
  }, []);
  const warning = perkMarginWarning(value, ticket, techPercent);
  if (!warning) return null;
  const vi = locale === "vi";
  return (
    <p role="alert" className="mt-2 rounded-xl border border-rose/40 bg-blush/60 px-3 py-2 text-xs leading-relaxed text-ink">
      {vi
        ? `Giảm ${warning.discountPercent}% trên vé $${ticket} (chia ${techPercent}/${100 - techPercent}): chủ chỉ giữ $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% giá gốc) vì thợ ăn giá gốc. Perk nhỏ giữ nguyên phần của chủ.`
        : `${warning.discountPercent}% off a $${ticket} ticket (${techPercent}/${100 - techPercent} split): you keep only $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% of full price) because your tech is paid on full price. A small perk keeps your share whole.`}
    </p>
  );
}
