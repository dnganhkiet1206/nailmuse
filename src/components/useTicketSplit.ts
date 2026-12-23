"use client";

import { useEffect, useState } from "react";
import { SPLIT_OPTIONS, type SplitId } from "@/lib/marginGuard";

/**
 * One ticket/split source for MoneyReport, JoinOfferPanel and
 * RebookStudio: the owner types her average ticket and tech/owner split
 * once and every margin surface reads the same values. Stored on-device
 * (polisha-margin, the key JoinOfferPanel already used); a server-known
 * average ticket seeds it when the device has none yet.
 */
export function useTicketSplit(serverTicketDollars = 0) {
  const [ticket, setTicket] = useState(serverTicketDollars > 0 ? serverTicketDollars : 60);
  const [splitId, setSplitId] = useState<SplitId>("60/40");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("polisha-margin") || "{}") as {
        ticket?: number; splitId?: SplitId; floor?: number;
      };
      // Server ticket is the owner's saved truth; device value only fills
      // the gap when the server has none.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (serverTicketDollars <= 0 && saved.ticket && saved.ticket > 0) setTicket(saved.ticket);
      if (saved.splitId && SPLIT_OPTIONS.some((s) => s.id === saved.splitId)) setSplitId(saved.splitId);
    } catch { /* defaults stand */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("polisha-margin") || "{}") as Record<string, unknown>;
      localStorage.setItem("polisha-margin", JSON.stringify({ ...saved, ticket, splitId }));
    } catch { /* private mode */ }
  }, [ticket, splitId]);

  const split = SPLIT_OPTIONS.find((s) => s.id === splitId) ?? SPLIT_OPTIONS[1];
  return { ticket, setTicket, splitId, setSplitId, split, techPercent: split.techPercent };
}
