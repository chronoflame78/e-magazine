// Database schema (Drizzle). Design: docs/features/content-model/design.md
//
// Pattern: each entity has a main row for data shared across languages, and a
// `*_translations` table with one row per (entity, locale) for translatable text.
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums and shared column helpers
// ---------------------------------------------------------------------------

// Relative import with extension: this file is also loaded directly by Node (scripts/seed.ts).
import { LOCALES } from "../lib/locales.ts";
export { DEFAULT_LOCALE, LOCALES, type Locale } from "../lib/locales.ts";

export const localeEnum = pgEnum("locale", LOCALES);
export const publishStatusEnum = pgEnum("publish_status", ["draft", "published", "archived"]);

/** Same pattern as `isValidSlug()` in src/lib/slug.ts. Keep the two in sync. */
const SLUG_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";
const slugCheck = (name: string, column: AnyPgColumn) =>
  check(name, sql`${column} ~ ${sql.raw(`'${SLUG_PATTERN}'`)}`);

const id = () => integer("id").primaryKey().generatedAlwaysAsIdentity();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------------------------------------------------------------------------
// Media (files live in R2; these rows hold metadata)
// ---------------------------------------------------------------------------

export const media = pgTable("media", {
  id: id(),
  r2Key: text("r2_key").notNull().unique(),
  mimeType: text("mime_type").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  credit: text("credit"), // photographer; not translated
  // Stored sizes (media-library D1): objects at "<r2_key>/<width>". Empty = one object at r2_key.
  variantWidths: integer("variant_widths").array().notNull().default(sql`'{}'::integer[]`),
  createdAt: createdAt(),
  createdBy: text("created_by"),
});

export const mediaTranslations = pgTable(
  "media_translations",
  {
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    alt: text("alt").notNull(),
    caption: text("caption"),
  },
  (t) => [primaryKey({ columns: [t.mediaId, t.locale] })],
);

// ---------------------------------------------------------------------------
// Categories (at most 2 levels deep; depth is enforced in app code)
// ---------------------------------------------------------------------------

export const categories = pgTable(
  "categories",
  {
    id: id(),
    parentId: integer("parent_id").references((): AnyPgColumn => categories.id, {
      onDelete: "restrict",
    }),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("categories_not_own_parent", sql`${t.parentId} <> ${t.id}`),
    index("categories_parent_idx").on(t.parentId),
  ],
);

export const categoryTranslations = pgTable(
  "category_translations",
  {
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.locale] }),
    unique("category_translations_locale_slug_key").on(t.locale, t.slug),
    slugCheck("category_translations_slug_format", t.slug),
  ],
);

// ---------------------------------------------------------------------------
// Authors (bylines, not logins: admin login is Cloudflare Access)
// ---------------------------------------------------------------------------

export const authors = pgTable(
  "authors",
  {
    id: id(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    avatarMediaId: integer("avatar_media_id").references(() => media.id, {
      onDelete: "restrict",
    }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [slugCheck("authors_slug_format", t.slug)],
);

export const authorTranslations = pgTable(
  "author_translations",
  {
    authorId: integer("author_id")
      .notNull()
      .references(() => authors.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    bio: text("bio"),
  },
  (t) => [primaryKey({ columns: [t.authorId, t.locale] })],
);

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export const tags = pgTable("tags", {
  id: id(),
  createdAt: createdAt(),
});

export const tagTranslations = pgTable(
  "tag_translations",
  {
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.tagId, t.locale] }),
    unique("tag_translations_locale_slug_key").on(t.locale, t.slug),
    slugCheck("tag_translations_slug_format", t.slug),
  ],
);

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

export const articles = pgTable(
  "articles",
  {
    id: id(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    // Required to publish; checked in app code, since drafts may not have one yet.
    heroMediaId: integer("hero_media_id").references(() => media.id, { onDelete: "restrict" }),
    // Set (database clock) when an editor ticks "Featured"; null otherwise. Newest featured
    // lead the home page and fill the sidebar (reading-pages R15).
    featuredAt: timestamp("featured_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    createdBy: text("created_by"),
    updatedBy: text("updated_by"),
  },
  (t) => [index("articles_category_idx").on(t.categoryId)],
);

export const articleTranslations = pgTable(
  "article_translations",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt"),
    bodyJson: jsonb("body_json").notNull(), // Tiptap document: the editing source
    bodyHtml: text("body_html").notNull(), // sanitized on save: what pages render
    credits: text("credits"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: publishStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    updatedBy: text("updated_by"),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.locale] }),
    unique("article_translations_locale_slug_key").on(t.locale, t.slug),
    slugCheck("article_translations_slug_format", t.slug),
    check(
      "article_translations_published_has_date",
      sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`,
    ),
    index("article_translations_listing_idx").on(t.locale, t.status, t.publishedAt.desc()),
  ],
);

/** Old slugs, so old URLs can 301 to the current one. */
export const articleSlugHistory = pgTable(
  "article_slug_history",
  {
    locale: localeEnum("locale").notNull(),
    slug: text("slug").notNull(),
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.locale, t.slug] }),
    index("article_slug_history_article_idx").on(t.articleId),
  ],
);

export const articleAuthors = pgTable(
  "article_authors",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    authorId: integer("author_id")
      .notNull()
      .references(() => authors.id, { onDelete: "restrict" }),
    position: integer("position").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.authorId] }),
    index("article_authors_author_idx").on(t.authorId),
  ],
);

export const articleTags = pgTable(
  "article_tags",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.tagId] }),
    index("article_tags_tag_idx").on(t.tagId),
  ],
);

/** Images inside article bodies, per language; blocks deleting a photo in use (media-library D7). */
export const articleMedia = pgTable(
  "article_media",
  {
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.locale, t.mediaId] }),
    index("article_media_media_idx").on(t.mediaId),
  ],
);

// ---------------------------------------------------------------------------
// Relations (for db.query.* relational queries)
// ---------------------------------------------------------------------------

export const mediaRelations = relations(media, ({ many }) => ({
  translations: many(mediaTranslations),
}));

export const mediaTranslationsRelations = relations(mediaTranslations, ({ one }) => ({
  media: one(media, { fields: [mediaTranslations.mediaId], references: [media.id] }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "category_parent",
  }),
  children: many(categories, { relationName: "category_parent" }),
  translations: many(categoryTranslations),
  articles: many(articles),
}));

export const categoryTranslationsRelations = relations(categoryTranslations, ({ one }) => ({
  category: one(categories, {
    fields: [categoryTranslations.categoryId],
    references: [categories.id],
  }),
}));

export const authorsRelations = relations(authors, ({ one, many }) => ({
  avatar: one(media, { fields: [authors.avatarMediaId], references: [media.id] }),
  translations: many(authorTranslations),
  articles: many(articleAuthors),
}));

export const authorTranslationsRelations = relations(authorTranslations, ({ one }) => ({
  author: one(authors, { fields: [authorTranslations.authorId], references: [authors.id] }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  translations: many(tagTranslations),
  articles: many(articleTags),
}));

export const tagTranslationsRelations = relations(tagTranslations, ({ one }) => ({
  tag: one(tags, { fields: [tagTranslations.tagId], references: [tags.id] }),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  category: one(categories, { fields: [articles.categoryId], references: [categories.id] }),
  hero: one(media, { fields: [articles.heroMediaId], references: [media.id] }),
  translations: many(articleTranslations),
  slugHistory: many(articleSlugHistory),
  authors: many(articleAuthors),
  tags: many(articleTags),
}));

export const articleTranslationsRelations = relations(articleTranslations, ({ one }) => ({
  article: one(articles, { fields: [articleTranslations.articleId], references: [articles.id] }),
}));

export const articleSlugHistoryRelations = relations(articleSlugHistory, ({ one }) => ({
  article: one(articles, { fields: [articleSlugHistory.articleId], references: [articles.id] }),
}));

export const articleAuthorsRelations = relations(articleAuthors, ({ one }) => ({
  article: one(articles, { fields: [articleAuthors.articleId], references: [articles.id] }),
  author: one(authors, { fields: [articleAuthors.authorId], references: [authors.id] }),
}));

export const articleTagsRelations = relations(articleTags, ({ one }) => ({
  article: one(articles, { fields: [articleTags.articleId], references: [articles.id] }),
  tag: one(tags, { fields: [articleTags.tagId], references: [tags.id] }),
}));

// ---------------------------------------------------------------------------
// Admin login attempts (rate limiting). Design: docs/features/admin/design.md (D5)
// ---------------------------------------------------------------------------

export const adminLoginAttempts = pgTable(
  "admin_login_attempts",
  {
    id: id(),
    ip: text("ip").notNull(),
    succeeded: boolean("succeeded").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("admin_login_attempts_time_idx").on(t.attemptedAt),
    index("admin_login_attempts_ip_time_idx").on(t.ip, t.attemptedAt),
  ],
);
