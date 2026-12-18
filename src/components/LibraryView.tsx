"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, Suspense, lazy } from "react";
import CopyButton from "./CopyButton";
// Lazy: dialog only loads when the user actually opens the editor.
const EditContentDialog = lazy(() => import("./EditContentDialog"));
import { FolderIcon, SparklesIcon } from "./icons";
import { captionWithTags, contentToText } from "@/lib/format";
import type { ContentItem } from "@/lib/types";

type Filter = "ready" | "all" | "post" | "campaign" | "used";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ready", label: "Ready to post" },
  { value: "all", label: "All" },
  { value: "post", label: "Social posts" },
  { value: "campaign", label: "Campaigns" },
  { value: "used", label: "Used" },
];

function matchesFilter(item: ContentItem, filter: Filter): boolean {
  if (filter === "ready") return item.status !== "used";
  if (filter === "all") return true;
  if (filter === "post") return item.kind === "post";
  if (filter === "campaign") return item.kind === "campaign";
  return item.status === "used";
}

function LibraryCard({
  item,
  onEdit,
  onToggle,
  onDelete,
}: {
  item: ContentItem;
  onEdit: (item: ContentItem) => void;
  onToggle: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
}) {
  const [busy, setBusy] = useState(false);
  const isPost = item.kind === "post";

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
            : [item.channel, item.title || "Campaign"]
                .filter(Boolean)
                .join(" · ")}
        </p>
        {item.status === "used" && (
          <span className="pill-rose ml-auto">Used</span>
        )}
      </div>

      {!isPost && item.channel === "Email" && (
        <p className="mt-3 text-xs text-muted">
          <span className="font-semibold uppercase tracking-wider">Subject:</span>{" "}
          <span className="font-semibold text-ink">{item.hook}</span>
        </p>
      )}
      <h3
        className={`text-base font-semibold leading-snug tracking-tight ${
          !isPost && item.channel === "Email" ? "mt-1.5" : "mt-3"
        }`}
      >
        {!isPost && item.channel === "Email" ? item.title : item.hook}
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
              : contentToText(item)
          }
          label={isPost ? "Copy caption" : "Copy message"}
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
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("ready");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ContentItem | null>(null);
  const deleteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (deleteTimer.current) clearTimeout(deleteTimer.current);
    };
  }, []);

  const counts = useMemo(
    () => ({
      ready: items.filter((i) => i.status !== "used").length,
      all: items.length,
      post: items.filter((i) => i.kind === "post").length,
      campaign: items.filter((i) => i.kind === "campaign").length,
      used: items.filter((i) => i.status === "used").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!matchesFilter(item, filter)) return false;
      if (!q) return true;
      return (
        item.hook.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q) ||
        item.hashtags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [items, filter, query]);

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

  function commitDelete(item: ContentItem) {
    void fetch(`/api/content/${item.id}`, { method: "DELETE" }).catch(() => {
      // If the request fails the item reappears on next load; nothing lost.
    });
  }

  function handleDelete(item: ContentItem) {
    // Optimistic remove with an undo window; the DELETE only fires after.
    if (pendingDelete && deleteTimer.current) {
      clearTimeout(deleteTimer.current);
      commitDelete(pendingDelete);
    }
    setItems((current) => current.filter((i) => i.id !== item.id));
    setPendingDelete(item);
    deleteTimer.current = setTimeout(() => {
      commitDelete(item);
      setPendingDelete(null);
    }, 6000);
  }

  function undoDelete() {
    if (!pendingDelete) return;
    if (deleteTimer.current) clearTimeout(deleteTimer.current);
    setItems((current) =>
      [...current, pendingDelete].sort((a, b) => b.id - a.id),
    );
    setPendingDelete(null);
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Library</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Everything you’ve written
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Every post and campaign you generate is saved here. Copy what you
          need, mark things as used once they’re live, and keep your best ideas
          handy.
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
              />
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
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map((item) => (
                <LibraryCard
                  key={item.id}
                  item={item}
                  onEdit={(i) => setEditing(i)}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      {pendingDelete && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-full bg-plum py-2.5 pl-5 pr-2.5 text-sm text-white shadow-[0_20px_44px_-18px_rgba(71,35,58,0.7)] lg:bottom-8"
        >
          <span>Removed from your library</span>
          <button
            type="button"
            onClick={undoDelete}
            className="rounded-full bg-white/15 px-4 py-1.5 font-semibold transition hover:bg-white/25 active:scale-95"
          >
            Undo
          </button>
        </div>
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
