"use client";

import { useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { STUDIO_STRINGS, type Locale } from "@/lib/i18n";

interface PhotoPost {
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

export default function PhotoCaptionStudio({
  locale = "en",
}: {
  locale?: Locale;
}) {
  const s = STUDIO_STRINGS[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [post, setPost] = useState<PhotoPost | null>(null);

  async function onFile(file: File | undefined) {
    setError("");
    setPost(null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setError("Please choose a JPG, PNG, or WebP photo.");
      return;
    }
    try {
      setPreview(await fileToResizedDataUrl(file));
    } catch {
      setError("That photo could not be read. Try another one.");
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
        setError(data?.message || "Something went wrong. Try again.");
        return;
      }
      setPost(data.post as PhotoPost);
      if (data.notice) setNotice(String(data.notice));
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const copyText = post
    ? `${post.hook}\n\n${post.body}\n\n${post.hashtags.join(" ")}`.trim()
    : "";

  return (
    <section className="card mb-8 p-5 sm:p-6" aria-label="Photo to caption">
      <h2 className="text-lg font-semibold tracking-tight">
        {s.photoTitle}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {s.photoBody}
      </p>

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
              alt="Your finished set"
              className="h-full w-full object-cover"
            />
          ) : (
            s.addPhoto
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Upload a photo of the finished set"
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        <div className="flex-1">
          <label className="label" htmlFor="photo-note">
            {s.photoNoteLabel}
          </label>
          <input
            id="photo-note"
            className="input"
            value={note}
            maxLength={300}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. almond chrome, done by Mai"
          />
          <button
            type="button"
            onClick={() => void generate()}
            disabled={!preview || busy}
            className="btn-primary mt-3 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? s.writingPhotoCaption : s.writePhotoCaption}
          </button>
          {error && (
            <p className="mt-2 text-sm text-rose-dark" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>

      {post && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-4" aria-live="polite">
          <p className="font-semibold">{post.hook}</p>
          <p className="mt-1 whitespace-pre-line text-sm text-ink">{post.body}</p>
          {post.hashtags.length > 0 && (
            <p className="mt-2 text-sm text-rose-dark">
              {post.hashtags.join(" ")}
            </p>
          )}
          {notice && <p className="meta-line mt-3">{notice}</p>}
          <div className="mt-3">
            <CopyButton text={copyText} label="Copy caption" />
          </div>
        </div>
      )}
    </section>
  );
}
