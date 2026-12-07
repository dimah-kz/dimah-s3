import type { MetadataRoute } from "next";
import { appName, siteDescription, siteTagline } from "@/lib/shared";
import { themeColors } from "@/lib/theme";

/** `/manifest.webmanifest`: the name and icons a browser shows for the site. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${appName} — ${siteTagline}`,
    short_name: appName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: themeColors.light,
    theme_color: themeColors.light,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/icon1", type: "image/png", sizes: "192x192" },
      { src: "/apple-icon", type: "image/png", sizes: "180x180" },
    ],
  };
}
