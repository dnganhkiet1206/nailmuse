"use client";

import Link from "next/link";
import { lazy, Suspense, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import type { DashboardPublishState } from "@/lib/publishing";
import type { ContentItem } from "@/lib/types";

const PublishDialog = lazy(() => import("./PublishDialog"));

/**
 * Publish in place from the dashboard ready list: one tap opens the same
 * explicit-channel dialog as Library/Calendar (pick channel, approve now
 * or queue for email approval). When a job already exists the button is
 * replaced by its honest state — uncertain never offers a blind retry,
 * it points at the queue to reconcile first.
 */
export default function ReadyPostActions({
  item,
  caption,
  copyLabel,
  publishState,
  photoDataUrl,
  layout = "row",
}: {
  item: ContentItem;
  caption: string;
  copyLabel: string;
  publishState: DashboardPublishState;
  /** The exact photo the caption was written for — never re-upload by hand. */
  photoDataUrl?: string;
  /** "card": two uniform full-width actions at a post card's foot. */
  layout?: "row" | "card";
}) {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [open, setOpen] = useState(false);
  const publishable =
    item.platform !== "TikTok" &&
    (publishState === "none" || publishState === "failed");

  const card = layout === "card";
  return (
    <div
      className={
        card
          ? "flex w-full items-stretch gap-2"
          : "flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:self-center"
      }
    >
      {publishable ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`btn-primary min-h-12 flex-1 ${card ? "px-3 text-sm" : "sm:flex-none"}`}
        >
          {publishState === "failed"
            ? vi ? "Đăng lại" : "Post again"
            : vi ? "Đăng ngay" : "Post now"}
        </button>
      ) : publishState !== "none" ? (
        <Link
          href="/app/settings#publishing"
          className={`btn-secondary btn-sm min-h-12 ${card ? "flex-1 px-3" : ""}`}
          aria-label={
            publishState === "uncertain"
              ? vi
                ? "Bài có thể đã đăng — kiểm tra kênh và đối soát trong hàng đợi, đừng đăng lại"
                : "This may already be posted — check the channel and reconcile in the queue, do not re-post"
              : undefined
          }
        >
          {publishState === "uncertain"
            ? vi ? "Kiểm tra kênh trước" : "Check channel first"
            : publishState === "published"
              ? vi ? "Đã đăng" : "Posted"
              : vi ? "Đang trong hàng đợi" : "In queue"}
        </Link>
      ) : null}
      <CopyButton
        text={caption}
        label={copyLabel}
        className={`btn-secondary btn-sm min-h-12 flex-1 ${card ? "px-3" : "sm:flex-none"}`}
      />
      {open && (
        <Suspense fallback={null}>
          <PublishDialog item={item} onClose={() => setOpen(false)} photoDataUrl={photoDataUrl} />
        </Suspense>
      )}
    </div>
  );
}
