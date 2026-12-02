import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cache } from "react";
import type { AppEnv } from "@/lib/env";
import * as schema from "./schema";

/**
 * Returns a Drizzle client for the current request.
 *
 * On Cloudflare the connection string comes from the Hyperdrive binding, which pools
 * connections at the edge. Locally it falls back to DATABASE_URL from .dev.vars.
 *
 * One client per request: Workers must not share I/O objects across requests. Inside a
 * React render, `cache` makes repeated calls in the same request reuse one client; in
 * route handlers each call creates its own.
 */
export const getDb = cache(async () => {
  const { env } = await getCloudflareContext({ async: true });
  const { HYPERDRIVE, DATABASE_URL } = env as AppEnv;
  const url = HYPERDRIVE?.connectionString ?? DATABASE_URL;
  if (!url) throw new Error("No database configured: set DATABASE_URL or bind HYPERDRIVE");

  // max: 5, as in Cloudflare's Hyperdrive examples. With max: 1, concurrent queries
  // (Promise.all) are pipelined on one connection, which hangs through Hyperdrive in
  // production (works locally). The Free plan allows 6 simultaneous connections per request.
  // fetch_types: false avoids an extra round-trip on every new connection.
  const client = postgres(url, { max: 5, fetch_types: false });
  return drizzle(client, { schema });
});

export type Db = Awaited<ReturnType<typeof getDb>>;
