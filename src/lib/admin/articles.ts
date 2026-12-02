// Saving articles. Pure database logic (testable in a rolled-back transaction); the
// Server Action wraps it with the auth check and cache revalidation.
// Design: docs/features/admin/design.md (D9–D11); body images: media-library D6, D7
import { and, eq, ne, sql } from "drizzle-orm";
import {
  articleAuthors,
  articleSlugHistory,
  articleTags,
  articleTranslations,
  articles,
  categories,
} from "@/db/schema";
import type { Locale } from "@/lib/locales";
import type { Queryable } from "@/lib/queries/public";
import { renderBody, writeArticleMedia } from "./media";
import type { ArticleInput, FieldErrors } from "./validate";

/** Cache tags and public paths a write affects (content-model contract + revalidatePath). */
export type Invalidation = { tags: string[]; paths: string[] };

export type SaveResult = { ok: true; id: number; invalidate: Invalidation } | { ok: false; errors: FieldErrors };

class SaveError extends Error {
  constructor(public errors: FieldErrors) {
    super("validation");
  }
}

const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";

function pgError(error: unknown): { code?: string; constraint_name?: string } {
  return ((error as { cause?: unknown })?.cause ?? error) as { code?: string; constraint_name?: string };
}

async function categoryWithParent(db: Queryable, categoryId: number): Promise<number[]> {
  const [row] = await db.select({ parentId: categories.parentId }).from(categories).where(eq(categories.id, categoryId));
  if (!row) return [];
  return row.parentId ? [categoryId, row.parentId] : [categoryId];
}

export async function saveArticle(db: Queryable, input: ArticleInput, editor: string): Promise<SaveResult> {
  try {
    return await db.transaction(async (tx) => {
      const tags = new Set<string>(["home"]);
      const paths = new Set<string>();

      // --- shared row -------------------------------------------------------
      let articleId = input.id;
      let oldCategoryId: number | null = null;
      if (articleId) {
        const [existing] = await tx.select().from(articles).where(eq(articles.id, articleId));
        if (!existing) throw new SaveError({ form: "This article no longer exists." });
        oldCategoryId = existing.categoryId;
        // Featured keeps its original time while it stays ticked (database clock, like published_at).
        const featuredAt = input.featured ? (existing.featuredAt ?? sql`now()`) : null;
        await tx
          .update(articles)
          .set({ categoryId: input.categoryId, heroMediaId: input.heroMediaId, featuredAt, updatedBy: editor })
          .where(eq(articles.id, articleId));
      } else {
        const [created] = await tx
          .insert(articles)
          .values({ categoryId: input.categoryId, heroMediaId: input.heroMediaId, featuredAt: input.featured ? sql`now()` : null, createdBy: editor, updatedBy: editor })
          .returning({ id: articles.id });
        articleId = created.id;
      }
      tags.add(`article:${articleId}`);
      for (const c of await categoryWithParent(tx, input.categoryId)) tags.add(`category:${c}`);
      if (oldCategoryId && oldCategoryId !== input.categoryId) {
        for (const c of await categoryWithParent(tx, oldCategoryId)) tags.add(`category:${c}`);
      }

      // --- translations -----------------------------------------------------
      const existingRows = await tx.select().from(articleTranslations).where(eq(articleTranslations.articleId, articleId));
      const existingByLocale = new Map(existingRows.map((r) => [r.locale, r]));

      for (const [locale, t] of Object.entries(input.translations) as [Locale, NonNullable<ArticleInput["translations"][Locale]>][]) {
        const existing = existingByLocale.get(locale);
        tags.add(`locale:${locale}`);
        paths.add(`/${locale}/${t.slug}`);

        // A slug that once belonged to another article stays reserved for its redirect.
        const [takenInHistory] = await tx
          .select({ articleId: articleSlugHistory.articleId })
          .from(articleSlugHistory)
          .where(and(eq(articleSlugHistory.locale, locale), eq(articleSlugHistory.slug, t.slug), ne(articleSlugHistory.articleId, articleId)));
        if (takenInHistory) {
          throw new SaveError({ [`${locale}.slug`]: "This slug used to belong to another article and still redirects there. Choose another." });
        }

        // Publishing sets published_at the first time only, from the DATABASE clock: the
        // public queries compare against now() in Postgres, so a Worker clock running ahead
        // would hide a just-published article (and the refresh could cache a 404).
        const publishedAt = t.status === "published" ? (existing?.publishedAt ?? sql`now()`) : (existing?.publishedAt ?? null);

        if (existing && existing.slug !== t.slug) {
          paths.add(`/${locale}/${existing.slug}`);
          // Keep the old URL working only if it was ever public.
          if (existing.publishedAt) {
            await tx.insert(articleSlugHistory).values({ locale, slug: existing.slug, articleId }).onConflictDoNothing();
          }
        }
        // Taking back one of this article's own old slugs: it is current again, not a redirect.
        await tx
          .delete(articleSlugHistory)
          .where(and(eq(articleSlugHistory.locale, locale), eq(articleSlugHistory.slug, t.slug), eq(articleSlugHistory.articleId, articleId)));

        // Rendered here, not in the form parser: image nodes need their photos' data (media-library D6).
        const body = await renderBody(tx, t.bodyJson, locale);
        const values = {
          title: t.title,
          slug: t.slug,
          excerpt: t.excerpt,
          bodyJson: t.bodyJson,
          bodyHtml: body.html,
          credits: t.credits,
          seoTitle: t.seoTitle,
          seoDescription: t.seoDescription,
          status: t.status,
          publishedAt,
          updatedBy: editor,
        };
        try {
          if (existing) {
            await tx
              .update(articleTranslations)
              .set(values)
              .where(and(eq(articleTranslations.articleId, articleId), eq(articleTranslations.locale, locale)));
          } else {
            await tx.insert(articleTranslations).values({ articleId, locale, ...values });
          }
        } catch (error) {
          const pg = pgError(error);
          if (pg.code === UNIQUE_VIOLATION && pg.constraint_name === "article_translations_locale_slug_key") {
            const language = locale === "vi" ? "Vietnamese" : "English";
            throw new SaveError({ [`${locale}.slug`]: `This slug is already used by another ${language} article.` });
          }
          throw error;
        }
        await writeArticleMedia(tx, articleId, locale, body.mediaIds);
      }

      // --- authors and tags (replaced; old and new both invalidated) -------
      const oldAuthors = await tx.select({ id: articleAuthors.authorId }).from(articleAuthors).where(eq(articleAuthors.articleId, articleId));
      const oldTags = await tx.select({ id: articleTags.tagId }).from(articleTags).where(eq(articleTags.articleId, articleId));
      for (const a of [...oldAuthors.map((r) => r.id), ...input.authorIds]) tags.add(`author:${a}`);
      for (const g of [...oldTags.map((r) => r.id), ...input.tagIds]) tags.add(`tag:${g}`);

      await tx.delete(articleAuthors).where(eq(articleAuthors.articleId, articleId));
      if (input.authorIds.length) {
        await tx.insert(articleAuthors).values(input.authorIds.map((authorId, position) => ({ articleId: articleId!, authorId, position })));
      }
      await tx.delete(articleTags).where(eq(articleTags.articleId, articleId));
      if (input.tagIds.length) {
        await tx.insert(articleTags).values(input.tagIds.map((tagId) => ({ articleId: articleId!, tagId })));
      }

      return { ok: true as const, id: articleId, invalidate: { tags: [...tags], paths: [...paths] } };
    });
  } catch (error) {
    if (error instanceof SaveError) return { ok: false, errors: error.errors };
    if (pgError(error).code === FOREIGN_KEY_VIOLATION) {
      return { ok: false, errors: { form: "A selected category, author, tag or image no longer exists. Reload the page." } };
    }
    throw error;
  }
}

