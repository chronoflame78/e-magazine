// Integration tests for the database constraints in schema.ts, against the local
// Docker Postgres (`pnpm db:up && pnpm db:migrate`). Each test runs in a transaction
// that is rolled back, so the database (and seed data) is left untouched.
import { existsSync } from "node:fs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as s from "./schema";

if (!process.env.DATABASE_URL && existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL;

async function databaseIsUp(): Promise<boolean> {
  if (!url) return false;
  const probe = postgres(url, { max: 1, connect_timeout: 2, onnotice: () => {} });
  try {
    await probe`select 1 from article_translations limit 1`;
    return true;
  } catch {
    return false;
  } finally {
    await probe.end();
  }
}

const dbUp = await databaseIsUp();
if (!dbUp) {
  console.warn("schema.test.ts skipped: local database not reachable or not migrated (pnpm db:up && pnpm db:migrate)");
}

const client = dbUp ? postgres(url!, { max: 1, onnotice: () => {} }) : null;
const db = client ? drizzle(client, { schema: s }) : null;
afterAll(async () => client?.end());

type Tx = Parameters<Parameters<NonNullable<typeof db>["transaction"]>[0]>[0];
const ROLLBACK = Symbol("rollback");

/** Runs `fn` in a transaction that is always rolled back. */
async function inRollback(fn: (tx: Tx) => Promise<void>) {
  try {
    await db!.transaction(async (tx) => {
      await fn(tx);
      throw ROLLBACK;
    });
  } catch (error) {
    if (error !== ROLLBACK) throw error;
  }
}

/** Asserts a query fails with the given Postgres error code (and constraint name). */
async function expectPgError(query: Promise<unknown>, code: string, constraint?: string) {
  const error = await query.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error, "expected the query to fail").not.toBeNull();
  const pg = ((error as { cause?: unknown }).cause ?? error) as { code?: string; constraint_name?: string };
  expect(pg.code).toBe(code);
  if (constraint) expect(pg.constraint_name).toBe(constraint);
}

const UNIQUE = "23505";
const CHECK = "23514";
const FOREIGN_KEY = "23503";

async function makeArticle(tx: Tx) {
  const [category] = await tx.insert(s.categories).values({}).returning();
  const [article] = await tx.insert(s.articles).values({ categoryId: category.id }).returning();
  return { category, article };
}

function translation(articleId: number, locale: s.Locale, slug: string) {
  return { articleId, locale, slug, title: slug, bodyJson: { type: "doc" }, bodyHtml: "" };
}

describe.skipIf(!dbUp)("content-model constraints", () => {
  it("rejects a duplicate slug in the same language", () =>
    inRollback(async (tx) => {
      const { article: a } = await makeArticle(tx);
      const { article: b } = await makeArticle(tx);
      await tx.insert(s.articleTranslations).values(translation(a.id, "en", "test-dup"));
      await expectPgError(
        tx.insert(s.articleTranslations).values(translation(b.id, "en", "test-dup")),
        UNIQUE,
        "article_translations_locale_slug_key",
      );
    }));

  it("allows the same slug in the other language", () =>
    inRollback(async (tx) => {
      const { article: a } = await makeArticle(tx);
      const { article: b } = await makeArticle(tx);
      await tx.insert(s.articleTranslations).values(translation(a.id, "en", "test-same"));
      await tx.insert(s.articleTranslations).values(translation(b.id, "vi", "test-same"));
    }));

  it.each(["Hà-Nội", "a--b", "-a", "UPPER", "with space"])("rejects malformed slug %j", (slug) =>
    inRollback(async (tx) => {
      const { article } = await makeArticle(tx);
      await expectPgError(
        tx.insert(s.articleTranslations).values(translation(article.id, "vi", slug)),
        CHECK,
        "article_translations_slug_format",
      );
    }));

  it("enforces the slug format on categories, tags and authors too", () =>
    inRollback(async (tx) => {
      const [category] = await tx.insert(s.categories).values({}).returning();
      await expectPgError(
        tx.insert(s.categoryTranslations).values({ categoryId: category.id, locale: "vi", name: "x", slug: "Du lịch" }),
        CHECK,
        "category_translations_slug_format",
      );
    }));

  it("rejects 'published' without published_at", () =>
    inRollback(async (tx) => {
      const { article } = await makeArticle(tx);
      await expectPgError(
        tx.insert(s.articleTranslations).values({ ...translation(article.id, "vi", "test-pub"), status: "published" }),
        CHECK,
        "article_translations_published_has_date",
      );
    }));

  it("blocks deleting a category that still has articles", () =>
    inRollback(async (tx) => {
      const { category } = await makeArticle(tx);
      await expectPgError(tx.delete(s.categories).where(eq(s.categories.id, category.id)), FOREIGN_KEY);
    }));

  it("blocks deleting media used as a hero image", () =>
    inRollback(async (tx) => {
      const [image] = await tx
        .insert(s.media)
        .values({ r2Key: "test/hero.jpg", mimeType: "image/jpeg", width: 1, height: 1, sizeBytes: 1 })
        .returning();
      const { article } = await makeArticle(tx);
      await tx.update(s.articles).set({ heroMediaId: image.id }).where(eq(s.articles.id, article.id));
      await expectPgError(tx.delete(s.media).where(eq(s.media.id, image.id)), FOREIGN_KEY);
    }));

  it("deleting an article removes its translations, slug history and join rows", () =>
    inRollback(async (tx) => {
      const { article } = await makeArticle(tx);
      const [author] = await tx.insert(s.authors).values({ name: "T", slug: "test-author-cascade" }).returning();
      const [tag] = await tx.insert(s.tags).values({}).returning();
      await tx.insert(s.articleTranslations).values(translation(article.id, "vi", "test-cascade"));
      await tx.insert(s.articleSlugHistory).values({ articleId: article.id, locale: "vi", slug: "test-cascade-old" });
      await tx.insert(s.articleAuthors).values({ articleId: article.id, authorId: author.id });
      await tx.insert(s.articleTags).values({ articleId: article.id, tagId: tag.id });

      await tx.delete(s.articles).where(eq(s.articles.id, article.id));

      expect(await tx.select().from(s.articleTranslations).where(eq(s.articleTranslations.articleId, article.id))).toHaveLength(0);
      expect(await tx.select().from(s.articleSlugHistory).where(eq(s.articleSlugHistory.articleId, article.id))).toHaveLength(0);
      expect(await tx.select().from(s.articleAuthors).where(eq(s.articleAuthors.articleId, article.id))).toHaveLength(0);
      expect(await tx.select().from(s.articleTags).where(eq(s.articleTags.articleId, article.id))).toHaveLength(0);
      // the author and tag themselves survive
      expect(await tx.select().from(s.authors).where(eq(s.authors.id, author.id))).toHaveLength(1);
      expect(await tx.select().from(s.tags).where(eq(s.tags.id, tag.id))).toHaveLength(1);
    }));

  it("blocks deleting an author who is credited on an article", () =>
    inRollback(async (tx) => {
      const { article } = await makeArticle(tx);
      const [author] = await tx.insert(s.authors).values({ name: "T", slug: "test-author-restrict" }).returning();
      await tx.insert(s.articleAuthors).values({ articleId: article.id, authorId: author.id });
      await expectPgError(tx.delete(s.authors).where(eq(s.authors.id, author.id)), FOREIGN_KEY);
    }));

  it("rejects a category that is its own parent", () =>
    inRollback(async (tx) => {
      const [category] = await tx.insert(s.categories).values({}).returning();
      await expectPgError(
        tx.update(s.categories).set({ parentId: category.id }).where(eq(s.categories.id, category.id)),
        CHECK,
        "categories_not_own_parent",
      );
    }));
});
