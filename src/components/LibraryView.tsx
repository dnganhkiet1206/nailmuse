"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, Suspense, lazy } from "react";
import CopyButton from "./CopyButton";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
const PublishDialog = lazy(() => import("./PublishDialog"));
import { useLocale } from "./LocaleProvider";
import { FolderIcon, SparklesIcon } from "./icons";
import { contentToText } from "@/lib/format";
import { apiErrorText, getCommonDictionary, kindText } from "@/lib/messages/common";
import { getLibraryDictionary } from "@/lib/messages/library";
import { getPublishingDictionary } from "@/lib/messages/publishing";
import { matchesSearchQuery } from "@/lib/search";
import { groupByTime } from "@/lib/timeGroups";
import type { ContentItem } from "@/lib/types";

type Filter = "ready" | "all" | "post" | "campaign" | "reply" | "used";

const FILTERS: Filter[] = ["ready", "all", "post", "campaign", "reply", "used"];

function matchesFilter(item: ContentItem, filter: Filter): boolean {
  if (filter === "ready") return item.status !== "used";
  if (filter === "all") return true;
  if (filter === "post") return item.kind === "post";
  if (filter === "campaign") return item.kind === "campaign";
  if (filter === "reply") return item.kind === "reply";
  return item.status === "used";
}

function LibraryCard({
  item,
  onEdit,
  onToggle,
  onDelete,
  onRegenerated,
  onPublish,
}: {
  item: ContentItem;
  onEdit: (item: ContentItem) => void;
  onToggle: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  onRegenerated: (item: ContentItem) => void;
  onPublish: (item: ContentItem) => void;
}) {
  const { locale } = useLocale();
  const t = getLibraryDictionary(locale);
  const c = getCommonDictionary(locale);
  const [busy, setBusy] = useState(false);
  const [regenBusy, setRegenBusy] = useState(false);
  const [regenError, setRegenError] = useState("");

  async function regenerate() {
    if (regenBusy) return;
    setRegenBusy(true);
    setRegenError("");
    try {
      const res = await fetch(`/api/content/${item.id}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.item) {
        setRegenError(apiErrorText(locale, data, t.card.regenerateFailed));
        return;
      }
      if (data.unchanged) {
        setRegenError(data.notice || t.card.regenerateFailed);
        return;
      }
      onRegenerated(data.item as ContentItem);
    } catch {
      setRegenError(c.errors.network);
    } finally {
      setRegenBusy(false);
    }
  }
  const isPost = item.kind === "post";
  const isReply = item.kind === "reply";
  const isEmail = item.kind === "campaign" && item.channel === "Email";

  async function toggle() {
    setBusy(true);
    await onToggle(item);
    setBusy(false);
  }

  return (
    <article className="card flex flex-col">
      <div className="flex items-center gap-2">
        <p className="meta-line">
          {isPost
            ? [item.dayLabel, item.platform, item.format]
                .filter(Boolean)
                .join(" · ")
            : isReply
              ? [item.title, item.platform].filter(Boolean).join(" · ")
              : [
                  item.channel,
                  item.title || kindText(locale, "campaign"),
                ]
                  .filter(Boolean)
                  .join(" · ")}
        </p>
        {item.status === "used" && (
          <span className="pill-rose ml-auto">{t.card.used}</span>
        )}
      </div>

      {isEmail && (
        <p className="mt-3 text-xs text-muted">
          <span className="font-semibold uppercase tracking-wider">
            {t.card.subject}
          </span>{" "}
          <span className="font-semibold text-ink">{item.hook}</span>
        </p>
      )}
      <h3
        className={`text-base font-semibold leading-snug tracking-tight ${
          isEmail ? "mt-1.5" : "mt-3"
        }`}
      >
        {isEmail ? item.title : item.hook}
      </h3>
      <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {item.body}
      </p>
      {item.hashtags.length > 0 && (
        <p className="mt-2.5 break-words text-xs font-medium text-rose-dark">
          {item.hashtags.join(" ")}
        </p>
      )}
      {isPost && (item.visualIdea || item.bestTime) && (
        <details className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs leading-relaxed text-muted">
          <summary className="cursor-pointer font-semibold text-ink">{locale === "vi" ? "Ý tưởng hình · giờ đăng" : "Visual idea · best time"}</summary>
          <p className="mt-1">
          {item.visualIdea && (
            <>
              <span className="font-semibold text-ink">{t.card.visual}</span>{" "}
              {item.visualIdea}
            </>
          )}
          {item.visualIdea && item.bestTime && " · "}
          {item.bestTime && (
            <>
              <span className="font-semibold text-ink">{t.card.bestTime}</span>{" "}
              {item.bestTime}
            </>
          )}
          </p>
        </details>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={
            contentToText(item)
          }
          label={
            isPost
              ? t.card.copyCaption
              : isReply
                ? t.card.copyReply
                : t.card.copyMessage
          }
          className="btn-primary btn-sm"
        />
        {isPost && item.platform !== "TikTok" && (
          <button
            type="button"
            onClick={() => onPublish(item)}
            className="btn-secondary btn-sm"
          >
            {getPublishingDictionary(locale).dialog.post}
          </button>
        )}
        <details className="ml-auto">
          <summary className="btn-ghost btn-sm cursor-pointer list-none" aria-label={locale === "vi" ? "Thêm thao tác" : "More actions"}>
            {locale === "vi" ? "Thêm" : "More"}
          </summary>
          <div className="mt-1 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="btn-ghost btn-sm"
        >
          {c.actions.edit}
        </button>
        <button
          type="button"
          onClick={() => void regenerate()}
          disabled={regenBusy}
          className="btn-ghost btn-sm"
        >
          {regenBusy ? t.card.writingVersion : t.card.newVersion}
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="btn-ghost btn-sm"
        >
          {item.status === "used" ? t.card.markAsNew : t.card.markAsUsed}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="btn-ghost btn-sm text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          {c.actions.delete}
        </button>
          </div>
        </details>
      </div>
      {regenError && (
        <p className="mt-2 text-xs text-rose-dark" role="alert">
          {regenError}
        </p>
      )}
    </article>
  );
}

export default function LibraryView({
  initialItems,
  total,
}: {
  initialItems: ContentItem[];
  total?: number;
}) {
  const { locale } = useLocale();
  const t = getLibraryDictionary(locale);
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("ready");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) {
        e.preventDefault();
        document.getElementById("library-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [publishing, setPublishing] = useState<ContentItem | null>(null);
  const { pendingItem, requestDelete, undo } = useUndoDelete(items, setItems);

  const counts = useMemo(
    () => ({
      ready: items.filter((i) => i.status !== "used").length,
      all: items.length,
      post: items.filter((i) => i.kind === "post").length,
      campaign: items.filter((i) => i.kind === "campaign").length,
      reply: items.filter((i) => i.kind === "reply").length,
      used: items.filter((i) => i.status === "used").length,
    }),
    [items],
  );

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          matchesFilter(item, filter) &&
          matchesSearchQuery(query, [
            item.hook,
            item.body,
            item.title,
            item.platform,
            item.channel,
            ...item.hashtags,
          ]),
      ),
    [items, filter, query],
  );

  const allText = filtered.map((item) => contentToText(item)).join("\n\n———\n\n");

  async function handleToggle(item: ContentItem) {
    const nextStatus = item.status === "used" ? "new" : "used";
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setItems((current) =>
          current.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i)),
        );
      }
    } catch {
      // Keep the previous state if the request failed.
    }
  }

  function handleSaved(updated: ContentItem) {
    setItems((current) =>
      current.map((i) => (i.id === updated.id ? updated : i)),
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="page-title">{t.title}</h1>
        {total !== undefined && total > items.length && (
          <p className="mt-2 text-sm text-muted" role="status">
            {t.showingRecent(items.length, total)}
          </p>
        )}
      </header>

      {items.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose-dark">
            <FolderIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-semibold">{t.empty.title}</h2>
          <p className="mt-1 max-w-sm text-sm text-muted">{t.empty.body}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/app/create" className="btn-primary btn-sm">
              <SparklesIcon className="h-3.5 w-3.5" />
              {t.empty.createCalendar}
            </Link>
            <Link href="/app/campaigns" className="btn-primary btn-sm">
              {t.empty.writeCampaign}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={`chip ${filter === f ? "chip-active" : ""}`}
                >
                  {t.filters[f]}
                  <span
                    className={`ml-0.5 text-[10px] ${
                      filter === f ? "font-semibold text-plum" : "text-muted"
                    }`}
                  >
                    {counts[f]}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="library-search" className="sr-only">
                {t.search.label}
              </label>
              <input
                id="library-search"
                type="search"
                className="input sm:w-56"
                placeholder={t.search.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && query) {
                    e.preventDefault();
                    setQuery("");
                  }
                }}
              />
              <p className="sr-only" role="status" aria-live="polite">
                {query.trim() ? t.search.status(filtered.length, query.trim()) : ""}
              </p>
              {filtered.length > 0 && (
                <CopyButton
                  text={allText}
                  label={t.copyShown(filtered.length)}
                  className="btn-secondary btn-sm whitespace-nowrap"
                />
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center py-12 text-center">
              <h2 className="text-xl font-semibold">{t.noMatches.title}</h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                {t.noMatches.body}
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                  className="btn-primary btn-sm"
                >
                  {t.noMatches.clear}
                </button>
                <Link href="/app/create" className="btn-primary btn-sm">
                  {t.noMatches.createNew}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {groupByTime(filtered).map((group) => (
                <section key={group.label} aria-label={t.timeGroups[group.label]}>
                  <h2 className="eyebrow mb-3">
                    {t.timeGroups[group.label]}
                    <span className="ml-2 font-medium normal-case tracking-normal text-muted">
                      {group.items.length}
                    </span>
                  </h2>
                  <div className="grid gap-4 lg:grid-cols-2">
                    {group.items.map((item) => (
                      <LibraryCard
                        key={item.id}
                        item={item}
                        onEdit={(i) => setEditing(i)}
                        onToggle={handleToggle}
                        onDelete={requestDelete}
                        onRegenerated={(newItem) =>
                          setItems((prev) => [newItem, ...prev])
                        }
                        onPublish={setPublishing}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {pendingItem && (
        <UndoDeleteToast message={t.toastRemoved} onUndo={undo} />
      )}

      {publishing && (
        <Suspense fallback={null}>
          <PublishDialog item={publishing} onClose={() => setPublishing(null)} />
        </Suspense>
      )}

      {editing && (
        <Suspense fallback={null}>
        <EditContentDialog
          item={editing}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
        </Suspense>
      )}
    </div>
  );
}
