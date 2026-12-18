import type { ContentItem, GeneratedCampaign, GeneratedPost } from "./types";

export function formatPostText(post: {
  day?: string;
  platform?: string;
  format?: string;
  hook: string;
  caption: string;
  hashtags: string[];
  cta?: string;
  visualIdea?: string;
  bestTime?: string;
}): string {
  const lines: string[] = [];
  if (post.day || post.platform) {
    lines.push(
      [post.day, post.platform, post.format].filter(Boolean).join(" · "),
    );
  }
  lines.push(post.hook, "", post.caption);
  if (post.hashtags.length) lines.push("", post.hashtags.join(" "));
  if (post.cta) lines.push("", `CTA: ${post.cta}`);
  if (post.visualIdea) lines.push(`Visual: ${post.visualIdea}`);
  if (post.bestTime) lines.push(`Best time: ${post.bestTime}`);
  return lines.join("\n");
}

export function formatGeneratedPost(post: GeneratedPost): string {
  return formatPostText({
    day: post.day,
    platform: post.platform,
    format: post.format,
    hook: post.hook,
    caption: post.caption,
    hashtags: post.hashtags,
    cta: post.cta,
    visualIdea: post.visualIdea,
    bestTime: post.bestTime,
  });
}

export function formatCampaignText(campaign: {
  channel?: string;
  headline: string;
  body: string;
  cta: string;
  tips?: string[];
}): string {
  const lines: string[] = [];
  if (campaign.channel) lines.push(`Channel: ${campaign.channel}`);
  lines.push(
    campaign.channel === "Email" ? `Subject: ${campaign.headline}` : campaign.headline,
    "",
    campaign.body,
  );
  if (campaign.cta) lines.push("", `CTA: ${campaign.cta}`);
  if (campaign.tips?.length) {
    lines.push("", "Tips:");
    for (const tip of campaign.tips) lines.push(`- ${tip}`);
  }
  return lines.join("\n");
}

export function formatGeneratedCampaign(campaign: GeneratedCampaign): string {
  return formatCampaignText({
    channel: campaign.channel,
    headline: campaign.headline,
    body: campaign.body,
    cta: campaign.cta,
    tips: campaign.tips,
  });
}

export function contentToText(item: ContentItem): string {
  if (item.kind === "post") {
    return formatPostText({
      day: item.dayLabel,
      platform: item.platform,
      format: item.format,
      hook: item.hook,
      caption: item.body,
      hashtags: item.hashtags,
      cta: item.cta,
      visualIdea: item.visualIdea,
      bestTime: item.bestTime,
    });
  }
  if (item.kind === "reply") return item.body;
  return formatCampaignText({
    channel: item.channel,
    headline: item.hook,
    body: item.body,
    cta: item.cta,
    tips: item.tips,
  });
}

export function captionWithTags(caption: string, hashtags: string[]): string {
  return hashtags.length ? `${caption}\n\n${hashtags.join(" ")}` : caption;
}
