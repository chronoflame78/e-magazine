// Saving and deleting categories, authors and tags. Pure database logic; the Server
// Actions add the auth check and revalidation. Design: docs/features/admin/design.md (D10, D12)
import { count, eq } from "drizzle-orm";
import {
  articleAuthors,
  articleTags,
  articles,
  authorTranslations,
  authors,
  categories,
  categoryTranslations,
  tagTranslations,
  tags,
} from "@/db/schema";
import { LOCALES } from "@/lib/locales";
import type { Queryable } from "@/lib/queries/public";
import type { Invalidation } from "./articles";
import type { AuthorInput, CategoryInput, FieldErrors, TagInput } from "./validate";

export type TaxonomyResult = { ok: true; id: number; invalidate: Invalidation } | { ok: false; errors: FieldErrors };

const UNIQUE_VIOLATION = "23505";

function uniqueViolation(error: unknown): string | null {
  const pg = ((error as { cause?: unknown })?.cause ?? error) as { code?: string; constraint_name?: string };
  return pg.code === UNIQUE_VIOLATION ? (pg.constraint_name ?? "") : null;
}

/** Turns a duplicate-slug error into a field message; rethrows anything else. */
function slugTaken(error: unknown, constraint: string, errors: FieldErrors): FieldErrors {
  const name = uniqueViolation(error);
  if (name === null || !name.includes(constraint)) throw error;
  return { ...errors, form: "That slug is already used. Choose another." };
}

// ---------------------------------------------------------------------------
// Categories (at most two levels: a parent must be top-level)
// ---------------------------------------------------------------------------

export async function saveCategory(db: Queryable, input: CategoryInput): Promise<TaxonomyResult> {
  if (input.parentId && input.parentId === input.id) return { ok: false, errors: { parentId: "A category can't be its own parent." } };
  if (input.parentId) {
    const [parent] = await db.select({ parentId: categories.parentId }).from(categories).where(eq(categories.id, input.parentId));
    if (!parent) return { ok: false, errors: { parentId: "That parent category no longer exists." } };
    if (parent.parentId) return { ok: false, errors: { parentId: "Subcategories can't have their own subcategories." } };
  }
  if (input.id && input.parentId) {
    const [{ n }] = await db.select({ n: count() }).from(categories).where(eq(categories.parentId, input.id));
    if (n > 0) return { ok: false, errors: { parentId: "This category has subcategories, so it must stay top-level." } };
  }

  try {
    return await db.transaction(async (tx) => {
      const tagsToBust = new Set<string>(["nav", "home"]);
      const paths = new Set<string>();
      let id = input.id;
      if (id) {
        const [old] = await tx.select().from(categories).where(eq(categories.id, id));
        if (!old) return { ok: false as const, errors: { form: "This category no longer exists." } };
        if (old.parentId) tagsToBust.add(`category:${old.parentId}`);
        for (const t of await tx.select().from(categoryTranslations).where(eq(categoryTranslations.categoryId, id))) {
          paths.add(`/${t.locale}/category/${t.slug}`);
        }
        await tx.update(categories).set({ parentId: input.parentId, position: input.position }).where(eq(categories.id, id));
        await tx.delete(categoryTranslations).where(eq(categoryTranslations.categoryId, id));
      } else {
        [{ id }] = await tx.insert(categories).values({ parentId: input.parentId, position: input.position }).returning({ id: categories.id });
      }
      await tx.insert(categoryTranslations).values(LOCALES.map((locale) => ({ categoryId: id!, locale, ...input.translations[locale] })));
      tagsToBust.add(`category:${id}`);
      if (input.parentId) tagsToBust.add(`category:${input.parentId}`);
      for (const locale of LOCALES) paths.add(`/${locale}/category/${input.translations[locale].slug}`);
      return { ok: true as const, id: id!, invalidate: { tags: [...tagsToBust], paths: [...paths] } };
    });
  } catch (error) {
    return { ok: false, errors: slugTaken(error, "category_translations_locale_slug", {}) };
  }
}

export async function deleteCategory(db: Queryable, id: number): Promise<TaxonomyResult> {
  const [[{ n: articleCount }], [{ n: childCount }]] = await Promise.all([
    db.select({ n: count() }).from(articles).where(eq(articles.categoryId, id)),
    db.select({ n: count() }).from(categories).where(eq(categories.parentId, id)),
  ]);
  if (articleCount || childCount) {
    const parts = [articleCount ? `${articleCount} article(s)` : "", childCount ? `${childCount} subcategory(ies)` : ""].filter(Boolean);
    return { ok: false, errors: { form: `Still used by ${parts.join(" and ")}. Move them first.` } };
  }
  const [row] = await db.select().from(categories).where(eq(categories.id, id));
  const slugs = await db.select().from(categoryTranslations).where(eq(categoryTranslations.categoryId, id));
  await db.delete(categories).where(eq(categories.id, id));
  return {
    ok: true,
    id,
    invalidate: {
      tags: ["nav", "home", `category:${id}`, ...(row?.parentId ? [`category:${row.parentId}`] : [])],
      paths: slugs.map((t) => `/${t.locale}/category/${t.slug}`),
    },
  };
}

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export async function saveTag(db: Queryable, input: TagInput): Promise<TaxonomyResult> {
  try {
    return await db.transaction(async (tx) => {
      const paths = new Set<string>();
      let id = input.id;
      if (id) {
        for (const t of await tx.select().from(tagTranslations).where(eq(tagTranslations.tagId, id))) paths.add(`/${t.locale}/tag/${t.slug}`);
        await tx.delete(tagTranslations).where(eq(tagTranslations.tagId, id));
      } else {
        [{ id }] = await tx.insert(tags).values({}).returning({ id: tags.id });
      }
      await tx.insert(tagTranslations).values(LOCALES.map((locale) => ({ tagId: id!, locale, ...input.translations[locale] })));
      for (const locale of LOCALES) paths.add(`/${locale}/tag/${input.translations[locale].slug}`);
      return { ok: true as const, id: id!, invalidate: { tags: [`tag:${id}`], paths: [...paths] } };
    });
  } catch (error) {
    return { ok: false, errors: slugTaken(error, "tag_translations_locale_slug", {}) };
  }
}

export async function deleteTag(db: Queryable, id: number): Promise<TaxonomyResult> {
  const [{ n }] = await db.select({ n: count() }).from(articleTags).where(eq(articleTags.tagId, id));
  if (n) return { ok: false, errors: { form: `Still used by ${n} article(s). Remove the tag from them first.` } };
  const slugs = await db.select().from(tagTranslations).where(eq(tagTranslations.tagId, id));
  await db.delete(tags).where(eq(tags.id, id));
  return { ok: true, id, invalidate: { tags: [`tag:${id}`], paths: slugs.map((t) => `/${t.locale}/tag/${t.slug}`) } };
}

// ---------------------------------------------------------------------------
// Authors
// ---------------------------------------------------------------------------

export async function saveAuthor(db: Queryable, input: AuthorInput): Promise<TaxonomyResult> {
  try {
    return await db.transaction(async (tx) => {
      const paths = new Set<string>();
      let id = input.id;
      const values = { name: input.name, slug: input.slug, avatarMediaId: input.avatarMediaId };
      if (id) {
        const [old] = await tx.select({ slug: authors.slug }).from(authors).where(eq(authors.id, id));
        if (!old) return { ok: false as const, errors: { form: "This author no longer exists." } };
        for (const locale of LOCALES) paths.add(`/${locale}/author/${old.slug}`);
        await tx.update(authors).set(values).where(eq(authors.id, id));
        await tx.delete(authorTranslations).where(eq(authorTranslations.authorId, id));
      } else {
        [{ id }] = await tx.insert(authors).values(values).returning({ id: authors.id });
      }
      await tx.insert(authorTranslations).values(LOCALES.map((locale) => ({ authorId: id!, locale, bio: input.bios[locale] })));
      for (const locale of LOCALES) paths.add(`/${locale}/author/${input.slug}`);
      return { ok: true as const, id: id!, invalidate: { tags: [`author:${id}`], paths: [...paths] } };
    });
  } catch (error) {
    const name = uniqueViolation(error);
    if (name !== null && name.includes("authors_slug")) return { ok: false, errors: { slug: "That slug is already used by another author." } };
    throw error;
  }
}

export async function deleteAuthor(db: Queryable, id: number): Promise<TaxonomyResult> {
  const [{ n }] = await db.select({ n: count() }).from(articleAuthors).where(eq(articleAuthors.authorId, id));
  if (n) return { ok: false, errors: { form: `Credited on ${n} article(s). Remove them from the byline first.` } };
  const [row] = await db.select({ slug: authors.slug }).from(authors).where(eq(authors.id, id));
  await db.delete(authors).where(eq(authors.id, id));
  return { ok: true, id, invalidate: { tags: [`author:${id}`], paths: row ? LOCALES.map((l) => `/${l}/author/${row.slug}`) : [] } };
}
