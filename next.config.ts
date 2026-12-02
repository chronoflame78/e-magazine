import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components (`cacheComponents` / `partialPrefetching`) are off on purpose:
  // the OpenNext Cloudflare adapter does not fully support them yet (pages hang in
  // the Workers runtime). We use the standard model instead: ISR + revalidateTag.
  // Revisit when https://github.com/opennextjs/opennextjs-cloudflare/pull/1318 ships.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
