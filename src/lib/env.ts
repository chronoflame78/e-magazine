// Runtime configuration. Design: docs/features/reading-pages/design.md (Observed Technical Debt / env)
//
// Read variables from the Cloudflare context, not from .env files: OpenNext copies
// .env / .env.local into the Worker bundle, where they override real Worker variables.
// All local settings therefore live in .dev.vars, which `pnpm dev` (via
// initOpenNextCloudflareForDev) and `pnpm preview` (wrangler) both load.
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type AppEnv = {
  /** Production: Cloudflare Hyperdrive binding in front of Neon. */
  HYPERDRIVE?: { connectionString: string };
  /** Local development only (Docker Postgres). */
  DATABASE_URL?: string;
  /** Absolute site origin for canonical URLs, Open Graph and the sitemap. */
  SITE_URL?: string;
  /** Where media files are served from (local: /dev-media; production: R2 public domain). */
  MEDIA_BASE_URL?: string;
  /** "on" lets search engines index the site; anything else hides it (deployment D2). */
  SITE_INDEXING?: string;
  /** Admin login (docs/features/admin/design.md): the username is a plain variable… */
  ADMIN_USERNAME?: string;
  /** …the password hash and the session signing key are Worker secrets. */
  ADMIN_PASSWORD_HASH?: string;
  SESSION_SECRET?: string;
};

export function indexingEnabled(): boolean {
  return appEnv().SITE_INDEXING === "on";
}

/** The current request's environment; falls back to process.env outside a request. */
export function appEnv(): AppEnv {
  try {
    return getCloudflareContext().env as AppEnv;
  } catch {
    return process.env as AppEnv;
  }
}
