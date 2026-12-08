import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bite Club",
    short_name: "Bite Club",
    description: "Rate Bengaluru's street food. Know what's open, what's clean, and what's actually good.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff5e4",
    theme_color: "#ff5a1f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
