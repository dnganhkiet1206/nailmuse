import type { ContentItem } from "./types";

/** What the owner pastes to clients: no internal channel/tips/CTA labels. */
export function contentToText(item: ContentItem): string {
  if (item.kind === "post") {
    return [item.hook, item.body, item.cta, item.hashtags.join(" ")]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join("\n\n");
  }
  if (item.kind === "reply") return item.body;
  const message = [item.body, item.cta].map((part) => part?.trim()).filter(Boolean).join("\n\n");
  if (item.channel === "Email" && item.hook) return `Subject: ${item.hook}\n\n${message}`;
  return message;
}

export function captionWithTags(caption: string, hashtags: string[]): string {
  return hashtags.length ? `${caption}\n\n${hashtags.join(" ")}` : caption;
}
