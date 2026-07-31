import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/data";

/** Baked at build time — required by `output: "export"`. */
export const dynamic = "force-static";


export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
