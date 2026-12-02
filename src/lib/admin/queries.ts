// Admin read queries: any status, never cached. Design: docs/features/admin/design.md
import { asc, desc, eq } from "drizzle-orm";
import {
  articleAuthors,
  articleTags,
  articleTranslations,
  articles,
  authorTranslations,
  authors,
  categories,
  media,
  mediaTranslations,
} from "@/db/schema";
import type { Locale } from "@/lib/locales";
import type { Queryable } from "@/lib/queries/public";
import type { Status } from "./validate";

export type Option = { id: number; label: string };

/** Article list: newest change first, with each language's title and status. */
export async function listArticlesForAdmin(db: Queryable) {
  const rows = await db.query.articles.findMany({
    orderBy: [desc(articles.updatedAt), desc(articles.id)],
    with: {
      translations: { columns: { locale: true, title: true, slug: true, status: true } },
      category: { with: { translations: { columns: { locale: true, name: true } } } },
    },
  });
  return rows.map((a) => ({
    id: a.id,
    updatedAt: a.updatedAt.toISOString(),
    updatedBy: a.updatedBy,
    category: a.category.translations.find((t) => t.locale === "vi")?.name ?? a.category.translations[0]?.name ?? "",
    translations: Object.fromEntries(a.translations.map((t) => [t.locale, { title: t.title, slug: t.slug, status: t.status as Status }])) as Partial<
      Record<Locale, { title: string; slug: string; status: Status }>
    >,
  }));
}

export type ArticleFormData = {
  id: number | null;
  categoryId: number | null;
  heroMediaId: number | null;
  authorIds: number[];
  tagIds: number[];
  translations: Partial<
    Record<
      Locale,
      {
        title: string;
        slug: string;
        excerpt: string | null;
        bodyJson: unknown;
        credits: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        status: Status;
        publishedAt: string | null;
      }
    >
  >;
};

export async function getArticleForEdit(db: Queryable, id: number): Promise<ArticleFormData | null> {
  const [article] = await db.select().from(articles).where(eq(articles.id, id));
  if (!article) return null;
  const [translations, authorRows, tagRows] = await Promise.all([
    db.select().from(articleTranslations).where(eq(articleTranslations.articleId, id)),
    db.select().from(articleAuthors).where(eq(articleAuthors.articleId, id)).orderBy(asc(articleAuthors.position)),
    db.select().from(articleTags).where(eq(articleTags.articleId, id)),
  ]);
  return {
    id,
    categoryId: article.categoryId,
    heroMediaId: article.heroMediaId,
    authorIds: authorRows.map((r) => r.authorId),
    tagIds: tagRows.map((r) => r.tagId),
    translations: Object.fromEntries(
      translations.map((t) => [
        t.locale,
        {
          title: t.title,
          slug: t.slug,
          excerpt: t.excerpt,
          bodyJson: t.bodyJson,
          credits: t.credits,
          seoTitle: t.seoTitle,
          seoDescription: t.seoDescription,
          status: t.status as Status,
          publishedAt: t.publishedAt?.toISOString() ?? null,
        },
      ]),
    ),
  };
}

/** Everything the article form needs for its pickers, labelled in Vietnamese where available. */
export async function getArticleFormOptions(db: Queryable) {
  const [cats, authorRows, tagRows, mediaRows] = await Promise.all([
    db.query.categories.findMany({ orderBy: [asc(categories.position), asc(categories.id)], with: { translations: true } }),
    db.select({ id: authors.id, name: authors.name }).from(authors).orderBy(asc(authors.name)),
    db.query.tags.findMany({ with: { translations: true } }),
    db.query.media.findMany({ orderBy: [desc(media.createdAt)], with: { translations: true } }),
  ]);
  const label = (rows: { locale: Locale; name?: string; alt?: string }[]) => {
    const vi = rows.find((r) => r.locale === "vi") ?? rows[0];
    return vi?.name ?? vi?.alt ?? "";
  };
  const byId = new Map(cats.map((c) => [c.id, c]));
  return {
    categories: cats.map((c) => ({
      id: c.id,
      label: c.parentId ? `${label(byId.get(c.parentId)?.translations ?? [])} › ${label(c.translations)}` : label(c.translations),
    })) satisfies Option[],
    authors: authorRows.map((a) => ({ id: a.id, label: a.name })) satisfies Option[],
    tags: tagRows.map((t) => ({ id: t.id, label: label(t.translations) })).sort((a, b) => a.label.localeCompare(b.label, "vi")) satisfies Option[],
    media: mediaRows.map((m) => ({ id: m.id, label: label(m.translations) || m.r2Key, r2Key: m.r2Key })),
  };
}

// ---------------------------------------------------------------------------
// Categories, authors, tags
// ---------------------------------------------------------------------------

export async function listCategoriesForAdmin(db: Queryable) {
  const rows = await db.query.categories.findMany({
    orderBy: [asc(categories.position), asc(categories.id)],
    with: { translations: true },
  });
  return rows.map((c) => ({
    id: c.id,
    parentId: c.parentId,
    position: c.position,
    translations: Object.fromEntries(c.translations.map((t) => [t.locale, { name: t.name, slug: t.slug, description: t.description }])) as Partial<
      Record<Locale, { name: string; slug: string; description: string | null }>
    >,
  }));
}

export async function listTagsForAdmin(db: Queryable) {
  const rows = await db.query.tags.findMany({ with: { translations: true } });
  return rows
    .map((t) => ({
      id: t.id,
      translations: Object.fromEntries(t.translations.map((x) => [x.locale, { name: x.name, slug: x.slug }])) as Partial<
        Record<Locale, { name: string; slug: string }>
      >,
    }))
    .sort((a, b) => (a.translations.vi?.name ?? "").localeCompare(b.translations.vi?.name ?? "", "vi"));
}

export async function listAuthorsForAdmin(db: Queryable) {
  const rows = await db.select().from(authors).orderBy(asc(authors.name));
  const bios = await db.select().from(authorTranslations);
  return rows.map((a) => ({
    id: a.id,
    name: a.name,
    slug: a.slug,
    avatarMediaId: a.avatarMediaId,
    bios: Object.fromEntries(bios.filter((b) => b.authorId === a.id).map((b) => [b.locale, b.bio])) as Partial<Record<Locale, string | null>>,
  }));
}

export async function listMediaOptions(db: Queryable): Promise<Option[]> {
  const rows = await db
    .select({ id: media.id, r2Key: media.r2Key, alt: mediaTranslations.alt })
    .from(media)
    .leftJoin(mediaTranslations, eq(mediaTranslations.mediaId, media.id))
    .orderBy(desc(media.createdAt));
  const seen = new Map<number, Option>();
  for (const r of rows) if (!seen.has(r.id)) seen.set(r.id, { id: r.id, label: r.alt ?? r.r2Key });
  return [...seen.values()];
}

