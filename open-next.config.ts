import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  // Temporary: serves pages prerendered at build time, read-only, no Cloudflare
  // resources needed. Real ISR (pages refreshed when an article is published) needs a
  // writable cache (KV or R2) plus a tag cache (D1); see docs/features/caching.
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
