import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/config";

// Makes the customer app installable ("Add to Home Screen") on phones, so
// I Gotta Guy opens full-screen like a native app straight into /app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} Lawn Service`,
    short_name: SITE_NAME,
    description: SITE_TAGLINE,
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070c08",
    theme_color: "#070c08",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
