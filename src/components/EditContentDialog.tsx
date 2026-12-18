"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CloseIcon } from "./icons";
import { useFocusTrap } from "./useFocusTrap";
import type { ContentItem } from "@/lib/types";

function fieldLabels(item: ContentItem): { hook: string; body: string } {
  if (item.kind === "post") {
    return { hook: "Hook / first line", body: "Caption" };
  }
  if (item.kind === "reply") {
    return { hook: "Label (for your library)", body: "Reply text" };
  }
  if (item.channel === "Email") {
    return { hook: "Subject line", body: "Email body" };
  }
  if (item.channel === "SMS") {
    return { hook: "Headline", body: "Text message" };
  }
  return { hook: "Headline", body: "Message" };
}

export default function EditContentDialog({
  item,
  onSaved,
  onClose,
}: {
  item: ContentItem;
  onSaved: (item: ContentItem) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [hook, setHook] = useState(item.hook);
  const [body, setBody] = useState(item.body);
  const [cta, setCta] = useState(item.cta);
  const [hashtags, setHashtags] = useState(item.hashtags.join(" "));
  const [visualIdea, setVisualIdea] = useState(item.visualIdea);
  const [bestTime, setBestTime] = useState(item.bestTime);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dialogRef = useFocusTrap<HTMLDivElement>(true);
  const isPost = item.kind === "post";
  const isCampaign = item.kind === "campaign";
  const labels = fieldLabels(item);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!hook.trim()) {
      setError(`${labels.hook} can’t be empty.`);
      return;
    }
    if (!body.trim()) {
      setError(`${labels.body} can’t be empty.`);
      return;
    }
    setSaving(true);
    try {
      const payload = isPost
        ? { hook, body, cta, hashtags, visualIdea, bestTime }
        : isCampaign
          ? { hook, body, cta, title }
          : { hook, body, cta };
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as {
        item?: ContentItem;
        message?: string;
      } | null;
      if (!res.ok || !data?.item) {
        setError(data?.message || "Could not save your changes. Please try again.");
        return;
      }
      onSaved(data.item);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 py-8 backdrop-blur-sm sm:py-12">
      <button
        type="button"
        aria-label="Close edit dialog"
        className="fixed inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-dialog-title"
        className="card relative z-10 w-full max-w-2xl space-y-5 p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Edit before posting</p>
            <h2
              id="edit-dialog-title"
              className="mt-1 text-2xl font-semibold"
            >
              {isPost
                ? "Edit post"
                : isCampaign
                  ? "Edit campaign"
                  : "Edit review reply"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isCampaign && (
            <div>
              <label htmlFor="edit-title" className="label">
                Campaign name (for your library)
              </label>
              <input
                id="edit-title"
                type="text"
                className="input"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          )}

          <div>
            <label htmlFor="edit-hook" className="label">
              {labels.hook}
            </label>
            <input
              id="edit-hook"
              type="text"
              className="input"
              maxLength={200}
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="edit-body" className="label">
                {labels.body}
              </label>
              {isCampaign && item.channel === "SMS" && (
                <span
                  className={`text-xs ${
                    body.length > 300 ? "font-semibold text-rose-dark" : "text-muted"
                  }`}
                >
                  {body.length} / 300 characters
                </span>
              )}
            </div>
            <textarea
              id="edit-body"
              className={`input min-h-[160px] resize-y leading-relaxed ${
                isPost ? "" : "text-sm"
              }`}
              rows={isPost ? 7 : 8}
              maxLength={4000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          {isPost && (
            <>
              <div>
                <label htmlFor="edit-hashtags" className="label">
                  Hashtags
                </label>
                <input
                  id="edit-hashtags"
                  type="text"
                  className="input"
                  placeholder="#nails #gelmanicure #austin"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                />
                <p className="mt-1.5 text-xs text-muted">
                  Separate with spaces. Up to 12 tags; the # is added
                  automatically.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
                <div>
                  <label htmlFor="edit-visual" className="label">
                    Visual idea
                  </label>
                  <input
                    id="edit-visual"
                    type="text"
                    className="input"
                    maxLength={400}
                    value={visualIdea}
                    onChange={(e) => setVisualIdea(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="edit-time" className="label">
                    Best time
                  </label>
                  <input
                    id="edit-time"
                    type="text"
                    className="input"
                    maxLength={40}
                    placeholder="7:00 PM"
                    value={bestTime}
                    onChange={(e) => setBestTime(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="edit-cta" className="label">
              Call to action
            </label>
            <input
              id="edit-cta"
              type="text"
              className="input"
              maxLength={160}
              value={cta}
              onChange={(e) => setCta(e.target.value)}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
