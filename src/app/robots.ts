import type { MetadataRoute } from "next";
import { indexingEnabled } from "@/lib/env";
import { absoluteUrl } from "@/lib/seo";

// Per request, so SITE_URL is read at runtime rather than baked in at build time.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // Indexing off (sample data, pre-launch): keep crawlers out entirely (deployment D2).
  if (!indexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
