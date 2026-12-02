import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/queries";
import { absoluteUrl } from "@/lib/seo";

// Built per request (crawlers fetch it rarely), so builds never need a database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getSitemapEntries();
  return entries.map((e) => ({
    url: absoluteUrl(e.path),
    lastModified: e.lastModified ?? undefined,
    alternates: {
      languages: Object.fromEntries(Object.entries(e.alternates).map(([lang, path]) => [lang, absoluteUrl(path!)])),
    },
  }));
}
