"use client";

import { useRef, useState } from "react";
import ChoiceChips from "./ChoiceChips";
import { localizedChoiceOptions } from "@/lib/choiceOptions";
import CopyButton from "@/components/CopyButton";
import ReadyPostActions from "@/components/ReadyPostActions";
import type { ContentItem } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, noticeText } from "@/lib/messages/common";
import { getPhotoDictionary } from "@/lib/messages/photo";

interface PhotoPost extends Partial<ContentItem> {
  hook: string;
  body: string;
  hashtags: string[];
}

/** Resize in the browser so uploads stay small; the photo is never stored. */
async function fileToResizedDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

export default function PhotoCaptionStudio() {
  const { locale } = useLocale();
  const t = getPhotoDictionary(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [post, setPost] = useState<PhotoPost | null>(null);
  const [converting, setConverting] = useState(false);

  async function onFile(file: File | undefined) {
    setError("");
    setPost(null);
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError(t.errors.tooLarge);
      return;
    }
    const isHeic =
      /^image\/hei[cf]$/.test(file.type) || /\.hei[cf]$/i.test(file.name);
    if (!isHeic && !/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setError(t.errors.badType);
      return;
    }
    try {
      // Safari on iPhone/Mac can decode HEIC natively; canvas re-encode
      // also strips EXIF. Other browsers fall back to server conversion
      // (photo is converted on our server, never sent to a third party).
      setPreview(await fileToResizedDataUrl(file));
    } catch {
      if (!isHeic) {
        setError(t.errors.unreadable);
        return;
      }
      setConverting(true);
      try {
        const form = new FormData();
        form.set("photo", file);
        const res = await fetch("/api/generate/photo/convert", {
          method: "POST",
          body: form,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.imageDataUrl) {
          setError(apiErrorText(locale, data, t.errors.unreadable));
          return;
        }
        setPreview(String(data.imageDataUrl));
      } catch {
        setError(t.errors.network);
      } finally {
        setConverting(false);
      }
    }
  }

  async function generate() {
    if (!preview || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/generate/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: preview, note }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.post) {
        setError(apiErrorText(locale, data, t.errors.fallback));
        return;
      }
      setPost(data.post as PhotoPost);
      if (data.notice) setNotice(String(data.notice));
    } catch {
      setError(t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  const copyText = post
    ? `${post.hook}\n\n${post.body}\n\n${post.hashtags.join(" ")}`.trim()
    : "";

  return (
    <section className="card mb-8 p-5 sm:p-6" aria-label={t.sectionLabel}>
      <h1 className="text-lg font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-1 text-sm text-muted">{t.body}</p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line bg-sand/50 text-sm font-medium text-muted transition hover:border-gold hover:text-ink sm:w-36"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt={t.previewAlt}
              className="h-full w-full object-cover"
            />
          ) : (
            t.addPhoto
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
          className="sr-only"
          aria-label={t.uploadAria}
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        <div className="flex-1">
          <ChoiceChips
            label={t.noteLabel}
            value={note}
            onChange={setNote}
            options={localizedChoiceOptions("photoNote", locale === "vi")}
          />
          <details className="mt-2">
            <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
              {locale === "vi" ? "Mô tả khác (gõ tay)" : "Different note (type it)"}
            </summary>
            <label className="label" htmlFor="photo-note">
              {t.noteLabel}
            </label>
            <input
              id="photo-note"
              className="input"
              value={note}
              maxLength={300}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t.notePlaceholder}
            />
          </details>
          <button
            type="button"
            onClick={() => void generate()}
            disabled={!preview || busy}
            className="btn-primary mt-3 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? t.submitting : t.submit}
          </button>
          {converting && (
            <p className="mt-2 text-sm text-muted" role="status">
              {t.errors.converting}
            </p>
          )}
          {error && (
            <p className="mt-2 text-sm text-rose-dark" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>

      {post && (
        <div
          className="mt-5 rounded-2xl border border-line bg-white p-4"
          aria-live="polite"
        >
          <p className="font-semibold">{post.hook}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-ink">{post.body}</p>
          {post.hashtags.length > 0 && (
            <p className="mt-2 text-sm text-rose-dark">
              {post.hashtags.join(" ")}
            </p>
          )}
          {notice && (
            <p className="meta-line mt-3">{noticeText(locale, notice)}</p>
          )}
          <div className="mt-3">
            {post.id ? <ReadyPostActions item={post as ContentItem} caption={copyText} copyLabel={t.copy} publishState="none" photoDataUrl={preview} /> : <CopyButton text={copyText} label={t.copy} />}
          </div>
        </div>
      )}
    </section>
  );
}
