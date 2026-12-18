import type { MetadataRoute } from "next";

/** Installable web app manifest (Add to Home Screen on iOS/Android). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Polisha AI — AI Marketing Assistant for Nail Salons",
    short_name: "Polisha AI",
    description:
      "Social posts, promos, review requests and client win-backs for US nail salons, written in seconds.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#fbf7f3",
    theme_color: "#171310",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
