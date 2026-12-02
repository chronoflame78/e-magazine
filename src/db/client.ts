import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Returns a Drizzle client for the current request.
 *
 * On Cloudflare the connection string comes from the Hyperdrive binding, which pools
 * connections at the edge. Locally (`pnpm dev`) it falls back to DATABASE_URL.
 *
 * Create a new client per request: Workers must not share I/O objects across requests.
 */
export async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  const hyperdrive = (env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
  const url = hyperdrive?.connectionString ?? process.env.DATABASE_URL;
  if (!url) throw new Error("No database configured: set DATABASE_URL or bind HYPERDRIVE");

  // Hyperdrive does the pooling, so one connection per request is enough.
  // fetch_types: false avoids an extra round-trip on every new connection.
  const client = postgres(url, { max: 1, fetch_types: false, prepare: true });
  return drizzle(client, { schema });
}

export type Db = Awaited<ReturnType<typeof getDb>>;
