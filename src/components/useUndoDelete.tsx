"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useLocale } from "./LocaleProvider";
import { getCommonDictionary } from "@/lib/messages/common";

const UNDO_WINDOW_MS = 6000;

interface PendingDelete<T> {
  item: T;
  index: number;
}

function commitDelete(id: number) {
  // keepalive lets the DELETE finish even while the page is unloading.
  void fetch(`/api/content/${id}`, { method: "DELETE", keepalive: true }).catch(
    () => {
      // If the request fails the item reappears on next load; nothing lost.
    },
  );
}

/**
 * Optimistic delete with a 6s undo window, shared by Library, Calendar and
 * Campaigns so deleting feels identical everywhere (no blocking confirm).
 * The DELETE only fires when the window expires, when a second item is
 * deleted, or when the user leaves the page — navigating away mid-window
 * must not silently cancel a delete the UI already showed as done.
 */
export function useUndoDelete<T extends { id: number }>(
  items: T[],
  setItems: Dispatch<SetStateAction<T[]>>,
) {
  const [pending, setPending] = useState<PendingDelete<T> | null>(null);
  const pendingRef = useRef<PendingDelete<T> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (pendingRef.current) {
      commitDelete(pendingRef.current.item.id);
      pendingRef.current = null;
      setPending(null);
    }
  }, []);

  useEffect(() => {
    const onPageHide = () => {
      if (pendingRef.current) commitDelete(pendingRef.current.item.id);
      pendingRef.current = null;
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      // Unmount (in-app navigation) commits too — see note above.
      if (timer.current) clearTimeout(timer.current);
      if (pendingRef.current) commitDelete(pendingRef.current.item.id);
      pendingRef.current = null;
    };
  }, []);

  const requestDelete = useCallback(
    (item: T) => {
      flush(); // a second delete commits the first one immediately
      const index = items.findIndex((i) => i.id === item.id);
      const entry = { item, index: index < 0 ? items.length : index };
      pendingRef.current = entry;
      setPending(entry);
      setItems((current) => current.filter((i) => i.id !== item.id));
      timer.current = setTimeout(flush, UNDO_WINDOW_MS);
    },
    [flush, items, setItems],
  );

  const undo = useCallback(() => {
    const entry = pendingRef.current;
    if (!entry) return;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    pendingRef.current = null;
    setPending(null);
    setItems((current) => {
      if (current.some((i) => i.id === entry.item.id)) return current;
      const next = [...current];
      next.splice(Math.min(entry.index, next.length), 0, entry.item);
      return next;
    });
  }, [setItems]);

  return { pendingItem: pending?.item ?? null, requestDelete, undo };
}

export function UndoDeleteToast({
  message,
  onUndo,
}: {
  message: string;
  onUndo: () => void;
}) {
  const { locale } = useLocale();
  const t = getCommonDictionary(locale);
  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-full bg-plum py-2.5 pl-5 pr-2.5 text-sm text-white shadow-[0_20px_44px_-18px_rgba(71,35,58,0.7)] lg:bottom-8"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="rounded-full bg-white/15 px-4 py-1.5 font-semibold transition hover:bg-white/25 active:scale-95"
      >
        {t.actions.undo}
      </button>
    </div>
  );
}
