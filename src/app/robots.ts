import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Per request, so SITE_URL is read at runtime rather than baked in at build time.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
