"use client";

import { useState } from "react";
import ReadyPostActions from "@/components/ReadyPostActions";
import {
  ClockIcon,
  HeartIcon,
  ImageIcon,
  LogoMark,
  SparklesIcon,
  StarIcon,
  UsersIcon,
} from "@/components/icons";
import {
  isCarouselFormat,
  isVerticalFormat,
  platformDotClass,
  postCardScene,
  type PostSceneKind,
} from "@/lib/postCardScene";
import type { DashboardPublishState } from "@/lib/publishing";
import type { ContentItem } from "@/lib/types";

/**
 * A ready post drawn as the post itself (owner feedback 24/12/2026):
 * salon header, platform/format, day + time, a visual area whose scene
 * matches THIS post's content (never a repeated stock image, never a
 * fake client photo — labelled as a sample to replace with the salon's
 * real photo), caption that expands in place, and two uniform actions.
 */

const PALETTES = [
  "bg-[linear-gradient(140deg,#2b1620,#4a1f33_55%,#7a2e4a)]",
  "bg-[linear-gradient(140deg,#10201d,#173a33_55%,#1f5c4d)]",
  "bg-[linear-gradient(140deg,#141a2e,#1f2a4d_55%,#33477d)]",
  "bg-[linear-gradient(140deg,#241016,#471c26_55%,#7c2d3e)]",
  "bg-[linear-gradient(140deg,#1d1a10,#3a3319_55%,#6b5a24)]",
  "bg-[linear-gradient(140deg,#1c1226,#33204d_55%,#54337d)]",
  "bg-[linear-gradient(140deg,#101d24,#1a3542_55%,#26586e)]",
] as const;

const SCENE_ICONS: Record<PostSceneKind, typeof SparklesIcon> = {
  beforeAfter: ImageIcon,
  chrome: SparklesIcon,
  pedicure: HeartIcon,
  gelx: SparklesIcon,
  review: StarIcon,
  openChairs: ClockIcon,
  price: ImageIcon,
  seasonal: SparklesIcon,
  freshSet: HeartIcon,
};

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "P";
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export default function ReadyPostCard({
  item,
  index,
  salonName,
  caption,
  copyLabel,
  publishState,
  vi,
}: {
  item: ContentItem;
  index: number;
  salonName: string;
  caption: string;
  copyLabel: string;
  publishState: DashboardPublishState;
  vi: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const scene = postCardScene(item, index);
  const SceneIcon = SCENE_ICONS[scene.kind];
  const vertical = isVerticalFormat(item.platform, item.format);
  const carousel = isCarouselFormat(item.format);
  const name = salonName.trim() || "Polisha";
  const expandable =
    item.body.length > 150 || item.hashtags.length > 0 || Boolean(item.visualIdea);
  const captionId = `ready-caption-${item.id}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_2px_rgba(22,13,18,0.06),0_16px_36px_-20px_rgba(22,13,18,0.35)] transition duration-200 ease-[var(--ease-out)] motion-safe:hover:-translate-y-0.5">
      {/* Post header: who, where, when — like the real feed. */}
      <header className="flex items-start gap-3 p-4 pb-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-display text-sm font-bold text-plum"
        >
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold leading-tight">{name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${platformDotClass(item.platform)}`}
            />
            <span className="truncate">
              {[item.platform, item.format].filter(Boolean).join(" · ")}
            </span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          {item.dayLabel && (
            <p className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold leading-none">
              {item.dayLabel.replace(/^Day \d+ · /, "")}
            </p>
          )}
          {item.bestTime && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted">
              <ClockIcon className="h-3 w-3" />
              {item.bestTime}
            </p>
          )}
        </div>
      </header>

      {/* Visual area: scene matched to this post, labelled as a sample. */}
      <div
        role="img"
        aria-label={
          vi
            ? `Mẫu hình cho bài này: ${scene.labelVi}. ${scene.shootVi}. Thay bằng ảnh thật của tiệm khi đăng.`
            : `Sample visual for this post: ${scene.labelEn}. ${scene.shootEn}. Replace with your salon's real photo when posting.`
        }
        className={`relative aspect-[4/3] overflow-hidden text-white ${PALETTES[scene.palette]}`}
      >
        <div aria-hidden="true" className="absolute inset-0">
          {scene.kind === "beforeAfter" && (
            <>
              <span className="absolute inset-y-0 left-0 w-1/2 bg-black/35" />
              <span className="absolute inset-y-0 left-1/2 w-px bg-white/50" />
              <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                {vi ? "Trước" : "Before"}
              </span>
              <span className="absolute right-3 top-3 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-plum">
                {vi ? "Sau" : "After"}
              </span>
            </>
          )}
          <LogoMark className="absolute -right-4 bottom-0 h-32 w-32 rotate-6 text-white/15" />
          <span className="absolute left-1/2 top-[38%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm">
            {vertical ? (
              <span className="ml-1 h-0 w-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-white" />
            ) : (
              <SceneIcon className="h-6 w-6 text-gold" />
            )}
          </span>
          {vertical && (
            <span className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/25">
              <span className="block h-full w-1/3 rounded-full bg-gold" />
            </span>
          )}
          {carousel && (
            <>
              <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold">
                1/5
              </span>
              <span className="absolute bottom-3 left-4 flex gap-1">
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span
                    key={dot}
                    className={`h-1.5 w-1.5 rounded-full ${dot === 0 ? "bg-gold" : "bg-white/40"}`}
                  />
                ))}
              </span>
            </>
          )}
          <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
            {vi ? "Mẫu hình" : "Sample visual"}
          </span>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 p-4 pb-9">
          <p className="font-display text-xl font-semibold leading-tight">
            {vi ? scene.labelVi : scene.labelEn}
          </p>
          <p className="mt-0.5 text-xs text-white/85">
            {vi ? scene.shootVi : scene.shootEn}
          </p>
        </div>
      </div>

      {/* Caption: hook first, body expands in place. */}
      <div className="flex flex-1 flex-col p-4 pt-3">
        <h3 className="font-semibold leading-snug">{item.hook}</h3>
        <p
          id={captionId}
          className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-muted ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {item.body}
        </p>
        {expanded && item.hashtags.length > 0 && (
          <p className="mt-2 text-xs leading-relaxed text-rose-dark">
            {item.hashtags.map((tag) => `#${tag.replace(/^#/, "")}`).join(" ")}
          </p>
        )}
        {expanded && item.visualIdea && (
          <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
            <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <span className="font-semibold text-ink">
                {vi ? "Ý tưởng hình: " : "Visual idea: "}
              </span>
              {item.visualIdea}
            </span>
          </p>
        )}
        {expanded && item.cta && (
          <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
            <UsersIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{item.cta}</span>
          </p>
        )}
        {expandable && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls={captionId}
            className="mt-2 inline-flex min-h-9 items-center self-start rounded-full px-2 text-xs font-semibold text-rose-dark transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/50"
          >
            {expanded
              ? vi
                ? "Thu gọn"
                : "Show less"
              : vi
                ? "Xem caption đầy đủ"
                : "See full caption"}
          </button>
        )}
      </div>

      <div className="px-4 pb-4">
        <ReadyPostActions
          item={item}
          caption={caption}
          copyLabel={copyLabel}
          publishState={publishState}
          layout="card"
        />
      </div>
    </article>
  );
}
