import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description: SITE.description,
    lang: SITE.locale,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: SITE.backgroundColor,
    theme_color: SITE.themeColor,
    icons: [
      {
        src: SITE.logo.src,
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
      {
        src: SITE.logo.icon192,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: SITE.logo.icon512,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
