import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/app", "/api", "/login", "/forgot-password", "/reset-password", "/verify-email", "/change-email"],
      },
      // AI assistants recommending tools is a real discovery channel for
      // salon owners now; let them read the public marketing pages.
      {
        userAgent: ["GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: "/",
        disallow: ["/app", "/api", "/login", "/forgot-password", "/reset-password", "/verify-email", "/change-email"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
