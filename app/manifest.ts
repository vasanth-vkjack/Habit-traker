import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Habitly — Habit Tracker",
    short_name: "Habitly",
    description: "Track daily habits, mood, and motivation.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#EAF1F8",
    theme_color: "#2E5079",
    icons: [
      { src: "/icon-192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-192", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
