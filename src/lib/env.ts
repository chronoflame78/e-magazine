// Runtime configuration. Design: docs/features/reading-pages/design.md (Observed Technical Debt / env)
//
// Read variables from the Cloudflare context, not from .env files: OpenNext copies
// .env / .env.local into the Worker bundle, where they override real Worker variables.
// All local settings therefore live in .dev.vars, which `pnpm dev` (via
// initOpenNextCloudflareForDev) and `pnpm preview` (wrangler) both load.
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * The parts of Cloudflare's R2 binding the media routes use. Declared here rather than
 * relying on the generated cloudflare-env.d.ts, which isn't committed.
 */
type R2Object = { size: number; httpEtag: string; httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string>; writeHttpMetadata(headers: Headers): void };
export type MediaBucketBinding = {
  head(key: string): Promise<R2Object | null>;
  get(key: string, options?: { onlyIf?: Headers }): Promise<(R2Object & { body?: ReadableStream }) | null>;
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string> }): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
};

export type AppEnv = {
  /** Production: Cloudflare Hyperdrive binding in front of Neon. */
  HYPERDRIVE?: { connectionString: string };
  /** Local development only (Docker Postgres). */
  DATABASE_URL?: string;
  /** Absolute site origin for canonical URLs, Open Graph and the sitemap. */
  SITE_URL?: string;
  /** Where media files are served from: "/media" (the Worker route) or a custom domain on the bucket. */
  MEDIA_BASE_URL?: string;
  /** Uploaded photos (media-library D2). */
  MEDIA_BUCKET?: MediaBucketBinding;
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
