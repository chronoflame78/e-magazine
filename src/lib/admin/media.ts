// Media library: create, edit and delete photos, and render article bodies with their
// images. Database logic takes a db or transaction (tested in rolled-back transactions);
// the R2 bucket is passed in. Design: docs/features/media-library/design.md
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  articleAuthors,
  articleMedia,
  articleTags,
  articleTranslations,
  articles,
  authors,
  categories,
  media,
  mediaTranslations,
} from "@/db/schema";
import { LOCALES, type Locale } from "@/lib/locales";
import { isValidKey, isValidVariantWidth, mediaObjectKeys, UPLOAD_TYPES, type MediaRef } from "@/lib/media-shared";
import type { Queryable } from "@/lib/queries/public";
import { renderRichText, collectImageIds, type BodyImage } from "@/lib/richtext/render";
import type { Invalidation } from "./articles";
import type { FieldErrors, MediaInput } from "./validate";

/** The R2 operations this module needs (a fake in tests). */
export type MediaBucket = {
  head(key: string): Promise<{ size: number; httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string> } | null>;
  delete(keys: string | string[]): Promise<void>;
};

export type MediaResult = { ok: true; id: number; invalidate: Invalidation } | { ok: false; errors: FieldErrors };

const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";
const pgCode = (error: unknown) => (((error as { cause?: unknown })?.cause ?? error) as { code?: string }).code;

// ---------------------------------------------------------------------------
// Article bodies
// ---------------------------------------------------------------------------

/** Body-image data for `ids`, with alt text and caption in `locale` (alt falls back to Vietnamese). */
export async function loadBodyImages(db: Queryable, ids: number[], locale: Locale): Promise<Map<number, BodyImage>> {
  if (ids.length === 0) return new Map();
  const [rows, texts] = await Promise.all([
    db.select().from(media).where(inArray(media.id, ids)),
    db.select().from(mediaTranslations).where(inArray(mediaTranslations.mediaId, ids)),
  ]);
  const map = new Map<number, BodyImage>();
  for (const m of rows) {
    const own = texts.find((t) => t.mediaId === m.id && t.locale === locale);
    const vi = texts.find((t) => t.mediaId === m.id && t.locale === "vi");
    map.set(m.id, {
      r2Key: m.r2Key,
      variantWidths: m.variantWidths,
      width: m.width,
      height: m.height,
      alt: own?.alt ?? vi?.alt ?? "",
      caption: own ? own.caption : null,
      credit: m.credit,
    });
  }
  return map;
}

/** Renders a body with its images; returns the media ids that exist (for article_media). */
export async function renderBody(db: Queryable, doc: unknown, locale: Locale): Promise<{ html: string; mediaIds: number[] }> {
  const images = await loadBodyImages(db, collectImageIds(doc), locale);
  return { html: renderRichText(doc, { images }), mediaIds: [...images.keys()] };
}

/** Records which photos one language of an article uses (D7). */
export async function writeArticleMedia(db: Queryable, articleId: number, locale: Locale, mediaIds: number[]) {
  await db.delete(articleMedia).where(and(eq(articleMedia.articleId, articleId), eq(articleMedia.locale, locale)));
  if (mediaIds.length) await db.insert(articleMedia).values(mediaIds.map((mediaId) => ({ articleId, locale, mediaId })));
}

/** Everything a change to an article's content affects: same tags and paths as a save. */
async function articleInvalidation(db: Queryable, articleId: number, out: { tags: Set<string>; paths: Set<string> }) {
  const [article] = await db.select({ categoryId: articles.categoryId }).from(articles).where(eq(articles.id, articleId));
  if (!article) return;
  out.tags.add("home");
  out.tags.add(`article:${articleId}`);
  out.tags.add(`category:${article.categoryId}`);
  const [cat] = await db.select({ parentId: categories.parentId }).from(categories).where(eq(categories.id, article.categoryId));
  if (cat?.parentId) out.tags.add(`category:${cat.parentId}`);
  const [authorRows, tagRows, translations] = await Promise.all([
    db.select({ id: articleAuthors.authorId }).from(articleAuthors).where(eq(articleAuthors.articleId, articleId)),
    db.select({ id: articleTags.tagId }).from(articleTags).where(eq(articleTags.articleId, articleId)),
    db.select({ locale: articleTranslations.locale, slug: articleTranslations.slug }).from(articleTranslations).where(eq(articleTranslations.articleId, articleId)),
  ]);
  for (const a of authorRows) out.tags.add(`author:${a.id}`);
  for (const t of tagRows) out.tags.add(`tag:${t.id}`);
  for (const t of translations) {
    out.tags.add(`locale:${t.locale}`);
    out.paths.add(`/${t.locale}/${t.slug}`);
  }
}

// ---------------------------------------------------------------------------
// Usage
// ---------------------------------------------------------------------------

export type MediaUsage = {
  heroOf: { id: number; title: string }[];
  avatarOf: { id: number; name: string }[];
  bodyOf: { id: number; title: string; locale: Locale }[];
};

const articleTitle = (rows: { locale: Locale; title: string }[]) => (rows.find((r) => r.locale === "vi") ?? rows[0])?.title ?? "(untitled)";

export async function mediaUsage(db: Queryable, mediaId: number): Promise<MediaUsage> {
  const [heroRows, avatarRows, bodyRows] = await Promise.all([
    db.select({ id: articles.id }).from(articles).where(eq(articles.heroMediaId, mediaId)),
    db.select({ id: authors.id, name: authors.name }).from(authors).where(eq(authors.avatarMediaId, mediaId)),
    db.select({ id: articleMedia.articleId, locale: articleMedia.locale }).from(articleMedia).where(eq(articleMedia.mediaId, mediaId)),
  ]);
  const ids = [...new Set([...heroRows.map((r) => r.id), ...bodyRows.map((r) => r.id)])];
  const titles = ids.length
    ? await db
        .select({ id: articleTranslations.articleId, locale: articleTranslations.locale, title: articleTranslations.title })
        .from(articleTranslations)
        .where(inArray(articleTranslations.articleId, ids))
    : [];
  const title = (id: number) => articleTitle(titles.filter((t) => t.id === id));
  return {
    heroOf: heroRows.map((r) => ({ id: r.id, title: title(r.id) })),
    avatarOf: avatarRows,
    bodyOf: bodyRows.map((r) => ({ id: r.id, locale: r.locale, title: title(r.id) })),
  };
}

const usageCount = (u: MediaUsage) => u.heroOf.length + u.avatarOf.length + u.bodyOf.length;

// ---------------------------------------------------------------------------
// Create, update, delete
// ---------------------------------------------------------------------------

export type NewMedia = MediaInput & { key: string; widths: number[] };

async function writeTranslations(db: Queryable, mediaId: number, input: MediaInput) {
  for (const locale of LOCALES) {
    const t = input.translations[locale];
    if (t) {
      await db
        .insert(mediaTranslations)
        .values({ mediaId, locale, alt: t.alt, caption: t.caption })
        .onConflictDoUpdate({ target: [mediaTranslations.mediaId, mediaTranslations.locale], set: { alt: t.alt, caption: t.caption } });
    } else {
      await db.delete(mediaTranslations).where(and(eq(mediaTranslations.mediaId, mediaId), eq(mediaTranslations.locale, locale)));
    }
  }
}

/**
 * Saves the row for sizes already uploaded to R2 (D3). Every size must exist, have been
 * checked by the upload route (its width/height metadata), and share one format.
 */
export async function createMedia(db: Queryable, bucket: MediaBucket, input: NewMedia, editor: string): Promise<MediaResult> {
  const widths = [...new Set(input.widths)].sort((a, b) => a - b);
  if (!isValidKey(input.key) || widths.length === 0 || widths.length > 6 || !widths.every(isValidVariantWidth)) {
    return { ok: false, errors: { form: "The upload is incomplete. Try again." } };
  }
  const heads = await Promise.all(widths.map((w) => bucket.head(`${input.key}/${w}`)));
  const types = new Set(heads.map((h) => h?.httpMetadata?.contentType));
  const consistent =
    heads.every((h, i) => h && Number(h.customMetadata?.width) === widths[i] && Number(h.customMetadata?.height) > 0) &&
    types.size === 1 &&
    UPLOAD_TYPES.includes([...types][0] as (typeof UPLOAD_TYPES)[number]);
  if (!consistent) return { ok: false, errors: { form: "The upload is incomplete. Try again." } };

  const largest = heads[heads.length - 1]!;
  try {
    const id = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(media)
        .values({
          r2Key: input.key,
          variantWidths: widths,
          mimeType: [...types][0]!,
          width: widths[widths.length - 1],
          height: Number(largest.customMetadata!.height),
          sizeBytes: heads.reduce((sum, h) => sum + (h?.size ?? 0), 0),
          credit: input.credit,
          createdBy: editor,
        })
        .returning({ id: media.id });
      await writeTranslations(tx, row.id, input);
      return row.id;
    });
    return { ok: true, id, invalidate: { tags: [], paths: [] } };
  } catch (error) {
    if (pgCode(error) === UNIQUE_VIOLATION) return { ok: false, errors: { form: "This photo was already saved." } };
    throw error;
  }
}

/** Updates alt text, captions and credit, then re-renders every article body using the photo (D8). */
export async function updateMedia(db: Queryable, id: number, input: MediaInput): Promise<MediaResult> {
  return db.transaction(async (tx) => {
    const updated = await tx.update(media).set({ credit: input.credit }).where(eq(media.id, id)).returning({ id: media.id });
    if (updated.length === 0) return { ok: false as const, errors: { form: "This photo no longer exists." } };
    await writeTranslations(tx, id, input);

    const out = { tags: new Set<string>([`media:${id}`]), paths: new Set<string>() };
    const usage = await mediaUsage(tx, id);
    for (const a of usage.avatarOf) out.tags.add(`author:${a.id}`);
    for (const a of usage.heroOf) await articleInvalidation(tx, a.id, out);

    for (const use of usage.bodyOf) {
      const [t] = await tx
        .select({ bodyJson: articleTranslations.bodyJson, updatedAt: articleTranslations.updatedAt })
        .from(articleTranslations)
        .where(and(eq(articleTranslations.articleId, use.id), eq(articleTranslations.locale, use.locale)));
      if (!t) continue;
      const { html } = await renderBody(tx, t.bodyJson, use.locale);
      // Keep updated_at: the article's text didn't change, only a photo's caption.
      await tx
        .update(articleTranslations)
        .set({ bodyHtml: html, updatedAt: t.updatedAt })
        .where(and(eq(articleTranslations.articleId, use.id), eq(articleTranslations.locale, use.locale)));
      await articleInvalidation(tx, use.id, out);
    }
    return { ok: true as const, id, invalidate: { tags: [...out.tags], paths: [...out.paths] } };
  });
}

/** Deletes a photo that nothing uses, then its R2 objects (D7, D9). */
export async function deleteMedia(db: Queryable, bucket: MediaBucket, id: number): Promise<MediaResult> {
  const [row] = await db.select().from(media).where(eq(media.id, id));
  if (!row) return { ok: false, errors: { form: "This photo no longer exists." } };
  const usage = await mediaUsage(db, id);
  if (usageCount(usage) > 0) {
    const places = [
      ...usage.heroOf.map((a) => `hero of "${a.title}"`),
      ...usage.bodyOf.map((a) => `in the text of "${a.title}" (${a.locale})`),
      ...usage.avatarOf.map((a) => `portrait of ${a.name}`),
    ];
    return { ok: false, errors: { form: `This photo is in use: ${places.join("; ")}. Remove it there first.` } };
  }
  try {
    await db.delete(media).where(eq(media.id, id));
  } catch (error) {
    if (pgCode(error) === FOREIGN_KEY_VIOLATION) return { ok: false, errors: { form: "This photo is in use. Reload the page." } };
    throw error;
  }
  await bucket.delete(mediaObjectKeys(row));
  return { ok: true, id, invalidate: { tags: [`media:${id}`], paths: [] } };
}

// ---------------------------------------------------------------------------
// Admin reads
// ---------------------------------------------------------------------------

export type MediaListItem = MediaRef & { id: number; width: number; height: number; alt: string; uses: number; createdAt: string };

/** The library grid and the picker: newest first, Vietnamese alt text, how often each photo is used. */
export async function listMediaForAdmin(db: Queryable): Promise<MediaListItem[]> {
  const rows = await db
    .select({
      id: media.id,
      r2Key: media.r2Key,
      variantWidths: media.variantWidths,
      width: media.width,
      height: media.height,
      createdAt: media.createdAt,
      alt: mediaTranslations.alt,
      uses: sql<number>`(
        (select count(*) from ${articles} where ${articles.heroMediaId} = ${media.id}) +
        (select count(*) from ${authors} where ${authors.avatarMediaId} = ${media.id}) +
        (select count(distinct ${articleMedia.articleId}) from ${articleMedia} where ${articleMedia.mediaId} = ${media.id})
      )::int`,
    })
    .from(media)
    .leftJoin(mediaTranslations, and(eq(mediaTranslations.mediaId, media.id), eq(mediaTranslations.locale, "vi")))
    .orderBy(desc(media.createdAt), desc(media.id));
  return rows.map((r) => ({ ...r, alt: r.alt ?? "", createdAt: r.createdAt.toISOString() }));
}

export async function getMediaForEdit(db: Queryable, id: number) {
  const [row] = await db.select().from(media).where(eq(media.id, id));
  if (!row) return null;
  const [texts, usage] = await Promise.all([
    db.select().from(mediaTranslations).where(eq(mediaTranslations.mediaId, id)).orderBy(asc(mediaTranslations.locale)),
    mediaUsage(db, id),
  ]);
  return {
    id: row.id,
    r2Key: row.r2Key,
    variantWidths: row.variantWidths,
    width: row.width,
    height: row.height,
    sizeBytes: row.sizeBytes,
    mimeType: row.mimeType,
    credit: row.credit,
    createdAt: row.createdAt.toISOString(),
    translations: Object.fromEntries(texts.map((t) => [t.locale, { alt: t.alt, caption: t.caption }])) as MediaInput["translations"],
    usage,
  };
}
