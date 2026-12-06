// Slug helpers. Slugs are ASCII so URLs stay readable and shareable.
// Design: docs/features/content-model/design.md (D4)

/** Same pattern as the database check constraints in src/db/schema.ts. */
export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Turns any title, including Vietnamese, into a URL slug.
 *   "Phở bò Nam Định" → "pho-bo-nam-dinh"
 * Returns "" when nothing usable is left (e.g. only symbols); callers must handle that.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD") // split letters from their accent marks
    .replace(/[̀-ͯ]/g, "") // drop the accent marks
    .replace(/[đĐ]/g, "d") // đ is a separate letter, not d + a mark
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug);
}

/**
 * Words used by routes next to article slugs (`/{locale}/{slug}`), so they can't be
 * article slugs. The admin must reject these on save.
 * Design: docs/features/reading-pages/design.md (D4)
 */
export const RESERVED_SLUGS = [
  "about",
  "category",
  "author",
  "tag",
  "page",
  "search",
  "api",
  "admin",
  "sitemap",
  "rss",
] as const;

export function isReservedSlug(slug: string): boolean {
  return (RESERVED_SLUGS as readonly string[]).includes(slug);
}
