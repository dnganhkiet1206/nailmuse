"use client";

import { PAGE_STRINGS, type Locale } from "@/lib/i18n";

import Link from "next/link";
import { useMemo, useState, Suspense, lazy } from "react";
import CopyButton from "./CopyButton";
import { UndoDeleteToast, useUndoDelete } from "./useUndoDelete";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { FolderIcon, SparklesIcon } from "./icons";
import { captionWithTags, contentToText } from "@/lib/format";
import { matchesSearchQuery } from "@/lib/search";
import { groupByTime } from "@/lib/timeGroups";
import type { ContentItem } from "@/lib/types";

type Filter = "ready" | "all" | "post" | "campaign" | "reply" | "used";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ready", label: "Ready to post" },
  { value: "all", label: "All" },
  { value: "post", label: "Social posts" },
  { value: "campaign", label: "Campaigns" },
  { value: "reply", label: "Review replies" },
  { value: "used", label: "Used" },
];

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
}: {
  item: ContentItem;
  onEdit: (item: ContentItem) => void;
  onToggle: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  onRegenerated: (item: ContentItem) => void;
}) {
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
        setRegenError(data?.message || "Could not write a new version.");
        return;
      }
      onRegenerated(data.item as ContentItem);
    } catch {
      setRegenError("Network error. Try again.");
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
              : [item.channel, item.title || "Campaign"]
                  .filter(Boolean)
                  .join(" · ")}
        </p>
        {item.status === "used" && (
          <span className="pill-rose ml-auto">Used</span>
        )}
      </div>

      {isEmail && (
        <p className="mt-3 text-xs text-muted">
          <span className="font-semibold uppercase tracking-wider">Subject:</span>{" "}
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
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {item.body}
      </p>
      {item.hashtags.length > 0 && (
        <p className="mt-2.5 break-words text-xs font-medium text-rose-dark">
          {item.hashtags.join(" ")}
        </p>
      )}
      {isPost && (item.visualIdea || item.bestTime) && (
        <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs leading-relaxed text-muted">
          {item.visualIdea && (
            <>
              <span className="font-semibold text-ink">Visual:</span>{" "}
              {item.visualIdea}
            </>
          )}
          {item.visualIdea && item.bestTime && " · "}
          {item.bestTime && (
            <>
              <span className="font-semibold text-ink">Best time:</span>{" "}
              {item.bestTime}
            </>
          )}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
        <CopyButton
          text={
            isPost
              ? captionWithTags(item.body, item.hashtags)
              : isReply
                ? item.body
                : contentToText(item)
          }
          label={isPost ? "Copy caption" : isReply ? "Copy reply" : "Copy message"}
          className="btn-primary btn-sm"
        />
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="btn-ghost btn-sm"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => void regenerate()}
          disabled={regenBusy}
          className="btn-ghost btn-sm"
        >
          {regenBusy ? "Writing…" : "New version"}
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          className="btn-ghost btn-sm"
        >
          {item.status === "used" ? "Mark as new" : "Mark as used"}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="btn-ghost btn-sm ml-auto text-rose-dark hover:bg-blush hover:text-rose-dark"
        >
          Delete
        </button>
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
  locale = "en",
}: {
  initialItems: ContentItem[];
  total?: number;
  locale?: Locale;
}) {
  const s = PAGE_STRINGS[locale];
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("ready");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ContentItem | null>(null);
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
        <p className="eyebrow">{s.libraryEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {s.libraryTitle}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {s.libraryBody}
        </p>
        {total !== undefined && total > items.length && (
          <p className="mt-2 text-sm text-muted" role="status">
            Showing your {items.length} most recent of {total} saved items.
            Use Export in Settings to download everything.
          </p>
        )}
      </header>

      {items.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush text-rose-dark">
            <FolderIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-semibold">
            Your library is empty
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Generate a content calendar or a campaign and everything you create
            will land here for easy copying.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/app/create" className="btn-primary btn-sm">
              <SparklesIcon className="h-3.5 w-3.5" />
              Create a calendar
            </Link>
            <Link href="/app/campaigns" className="btn-primary btn-sm">
              Write a campaign
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  aria-pressed={filter === f.value}
                  className={`chip ${filter === f.value ? "chip-active" : ""}`}
                >
                  {f.label}
                  <span
                    className={`ml-0.5 text-[10px] ${
                      filter === f.value ? "text-blush" : "text-muted"
                    }`}
                  >
                    {counts[f.value]}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="library-search" className="sr-only">
                Search library
              </label>
              <input
                id="library-search"
                type="search"
                className="input sm:w-56"
                placeholder="Search captions, tags…"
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
                {query.trim()
                  ? `${filtered.length} result${filtered.length === 1 ? "" : "s"} for “${query.trim()}”`
                  : ""}
              </p>
              {filtered.length > 0 && (
                <CopyButton
                  text={allText}
                  label={`Copy shown (${filtered.length})`}
                  className="btn-secondary btn-sm whitespace-nowrap"
                />
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center py-12 text-center">
              <h2 className="text-xl font-semibold">
                Nothing matches yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Try a different filter or search term — or generate something
                new to add to your library.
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
                  Clear filters
                </button>
                <Link href="/app/create" className="btn-primary btn-sm">
                  Create new
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {groupByTime(filtered).map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <h2 className="eyebrow mb-3">
                    {group.label}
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
        <UndoDeleteToast message="Removed from your library" onUndo={undo} />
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
