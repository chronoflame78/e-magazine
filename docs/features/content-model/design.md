# Content model

The database schema for the magazine's content: articles and their Vietnamese/English
translations, categories, authors, tags and media. This document covers **tables,
constraints and the slug rules only**. Pages, the admin UI, URL patterns, search and
caching each get their own design doc and build on this one.

Status: **implemented** (approved 2026-12-02). Open questions Q1–Q6 resolved with the recommended answers.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **Translations live in separate `*_translations` tables**, one row per (entity, locale). Shared data (author, category, hero image) stays on the parent row. | One query shape for every entity; adding a third language later is data, not a migration. |
| D2 | **Publishing is per translation.** Each `article_translations` row has its own `status` and `published_at`. | Lets the Vietnamese version go live before the English one is translated. See Q1. |
| D3 | **Slugs are unique per locale, across all articles** (`unique(locale, slug)`), not per category. | Works with any URL pattern the article-page doc picks, and moving an article to another category never forces a slug change. |
| D4 | **Slug format enforced in the database**: `^[a-z0-9]+(-[a-z0-9]+)*$`. A `slugify()` helper turns Vietnamese titles into ASCII (`Hà Nội về đêm` → `ha-noi-ve-dem`, `đ` → `d`). | The rule in `AGENTS.md`, enforced where it can't be bypassed. |
| D5 | **Old article slugs are kept** in `article_slug_history`, so old URLs can 301 to the current one. | Breaking published links is a bug (`AGENTS.md`). |
| D6 | **One primary category per article**; cross-cutting topics use tags. | Gives every article one breadcrumb and one canonical place. The reference site shows one category per post. See Q2. |
| D7 | **Categories nest through `parent_id`**, at most 2 levels (Travel → North Vietnam), enforced in app code. | Matches the reference site's menu; deeper trees complicate menus and URLs for no gain. |
| D8 | **Authors are bylines, not logins.** Admin login is Cloudflare Access (by email); `authors` are the people credited on articles. An article can have several authors (ordered). A free-text `credits` line per translation covers "Text: …; Photo: …". | Contributors and photographers often never log in; the reference site uses credit lines. See Q3. |
| D9 | **Article body stored twice per translation**: `body_json` (Tiptap document, the source for re-editing) and `body_html` (sanitized HTML, produced on save, what pages render). | Pages render stored HTML with no conversion, keeping per-request CPU low (Free plan: 10 ms). JSON keeps editing lossless. |
| D10 | **Media rows hold metadata only**; the files live in R2 under `r2_key`. Alt text and caption are translatable; photographer credit is shared. | Alt text must be in the reader's language. |
| D11 | **Integer identity primary keys** (`integer generated always as identity`). | Small, readable in admin URLs and cache tags (`article:42`). Nothing public exposes ids except as cache tags. |
| D12 | **Deleting**: translations, join rows and slug history cascade with their parent. A category with articles, or media used as a hero image or avatar, **cannot** be deleted (`ON DELETE RESTRICT`). Articles are normally *archived*, not deleted. | Prevents dangling references from published pages. |
| D13 | **Audit columns**: `created_by` / `updated_by` store the editor's email from the Access JWT. | Cheap answer to "who changed this?" without a users table. |
| D14 | **Add Vitest now** (dev dependency only, no bundle impact): unit tests for `slugify()` and integration tests for the database constraints against the local Docker Postgres. | First feature with logic worth testing; `AGENTS.md` says the first such feature proposes the harness. |

### Open questions (resolved: recommendations accepted)

**Q1. Per-language publishing (D2), or publish both languages together?**
- *Per-language (recommended):* an article can be live in Vietnamese only. The
  language switcher then needs a rule for missing translations (the earlier open
  question: go to the other language's home page with a notice). Slightly more
  complex queries (filter on the translation's status).
- *Together:* status on `articles`; an article can't go live until both translations
  exist. Simpler, but blocks publishing on translation work.

**Q2. One category per article (D6), or several?**
If you want an article to appear under, say, both *Food* and *Travel*, the model needs
an `article_categories` join table plus a "primary" flag for the breadcrumb.
About half a day more across schema, admin and queries. Recommendation: one category + tags.

**Q3. Several authors per article (D8), or exactly one?**
One author is a single foreign key and a bit simpler. Several is a join table. I
recommend several, because writer + photographer pairs are common.

**Q4. Should category slug changes also leave redirects?**
Category renames are rare. I recommend **no** for now; editors are warned in the
admin that changing a category slug breaks its old URL. Adding it later is one table.

**Q5. Scheduled publishing (publish at a future time): needed now?**
The schema supports it (`published_at` in the future). But cached pages only change
when something revalidates them, so it also needs a Cloudflare Cron Trigger. I
recommend leaving it out of this feature.

**Q6. Revision history (see and restore older versions of an article): needed now?**
I recommend no. `updated_by` / `updated_at` record the last change only.

### Not covered here (own design docs later)
URL patterns and article/category pages · admin forms · media upload to R2 ·
full-text search (adds a search column and index to `article_translations`) ·
homepage layout and featured articles · "Photo of the day" · events ("What's on") ·
the writable page cache.

---

## Existing architecture involved

- `src/db/schema.ts`: empty placeholder (`export {}`); this feature fills it.
- `src/db/client.ts`: `getDb()` returns a Drizzle client per request. Unchanged, except
  it passes the schema to `drizzle()` so relational queries (`db.query.articles…`) work.
- `drizzle.config.ts`: already points at `src/db/schema.ts`, writes to `drizzle/`.
- No queries, pages or admin forms read the schema yet. Nothing breaks.

## Schema

```mermaid
erDiagram
  categories ||--o{ categories : "parent_id"
  categories ||--o{ category_translations : ""
  categories ||--o{ articles : "category_id"
  articles ||--o{ article_translations : ""
  articles ||--o{ article_slug_history : ""
  articles ||--o{ article_authors : ""
  authors  ||--o{ article_authors : ""
  authors  ||--o{ author_translations : ""
  articles ||--o{ article_tags : ""
  tags     ||--o{ article_tags : ""
  tags     ||--o{ tag_translations : ""
  media    ||--o{ media_translations : ""
  media    |o--o{ articles : "hero_media_id"
  media    |o--o{ authors : "avatar_media_id"
```

### Enums

| Enum | Values |
|---|---|
| `locale` | `vi`, `en` |
| `publish_status` | `draft`, `published`, `archived` |

All timestamps are `timestamptz`. `created_at` defaults to `now()`; `updated_at`
defaults to `now()` and is set by the app on every update (Drizzle `$onUpdate`).

### `media`
| Column | Type | Notes |
|---|---|---|
| `id` | integer identity PK | |
| `r2_key` | text, unique, not null | e.g. `2026/12/hoi-an-lanterns-3f9a.jpg` |
| `mime_type` | text, not null | |
| `width`, `height` | integer, not null | needed for `next/image` and to avoid layout shift |
| `size_bytes` | integer, not null | |
| `credit` | text, null | photographer; not translated |
| `created_at`, `created_by` | | |

### `media_translations`
`media_id` FK → media (cascade) · `locale` · `alt` text not null · `caption` text null.
PK (`media_id`, `locale`).

### `categories`
| Column | Type | Notes |
|---|---|---|
| `id` | integer identity PK | |
| `parent_id` | integer FK → categories, null, restrict | null = top level; depth ≤ 2 checked in app |
| `position` | integer, not null, default 0 | order in menus among siblings |
| `created_at`, `updated_at` | | |

Check: `parent_id <> id`.

### `category_translations`
`category_id` FK (cascade) · `locale` · `name` not null · `slug` not null (format check) ·
`description` null. PK (`category_id`, `locale`). Unique (`locale`, `slug`).

### `authors`
| Column | Type | Notes |
|---|---|---|
| `id` | integer identity PK | |
| `name` | text, not null | names aren't translated |
| `slug` | text, unique, not null, format check | one slug for both languages (it's a name) |
| `avatar_media_id` | FK → media, null, restrict | |
| `created_at`, `updated_at` | | |

### `author_translations`
`author_id` FK (cascade) · `locale` · `bio` text null. PK (`author_id`, `locale`).

### `tags` / `tag_translations`
`tags`: `id`, `created_at`.
`tag_translations`: `tag_id` FK (cascade) · `locale` · `name` · `slug` (format check).
PK (`tag_id`, `locale`). Unique (`locale`, `slug`).

### `articles` (shared across languages)
| Column | Type | Notes |
|---|---|---|
| `id` | integer identity PK | |
| `category_id` | FK → categories, not null, restrict | primary category |
| `hero_media_id` | FK → media, null, restrict | required to publish, checked in app |
| `created_at`, `updated_at`, `created_by`, `updated_by` | | |

Index: `category_id`.

### `article_translations`
| Column | Type | Notes |
|---|---|---|
| `article_id` | FK → articles (cascade) | |
| `locale` | `locale` | |
| `title` | text, not null | |
| `slug` | text, not null, format check | unique per locale |
| `excerpt` | text, null | the dek / standfirst shown on listings |
| `body_json` | jsonb, not null | Tiptap document, editing source |
| `body_html` | text, not null | sanitized HTML, rendered by pages |
| `credits` | text, null | "Text: …; Photo: …" |
| `seo_title`, `seo_description` | text, null | fall back to `title` / `excerpt` |
| `status` | `publish_status`, not null, default `draft` | |
| `published_at` | timestamptz, null | set on first publish; kept on later edits |
| `created_at`, `updated_at`, `updated_by` | | |

- PK (`article_id`, `locale`). Unique (`locale`, `slug`).
- Check: `status <> 'published' OR published_at IS NOT NULL`.
- Index (`locale`, `status`, `published_at DESC`) for "latest published in this language".

### `article_slug_history`
`locale` · `slug` · `article_id` FK (cascade) · `created_at`.
PK (`locale`, `slug`).

When a translation's slug changes, the old slug is inserted here in the same
transaction. Rules, enforced in the app's save function:
- A new slug may not equal a slug in history that belongs to **another** article
  (it would hijack that article's old links).
- If an article takes back one of its own old slugs, that history row is deleted.

### `article_authors`
`article_id` FK (cascade) · `author_id` FK (restrict) · `position` integer.
PK (`article_id`, `author_id`).

### `article_tags`
`article_id` FK (cascade) · `tag_id` FK (cascade). PK (`article_id`, `tag_id`).
Index on `tag_id` for tag pages.

## Approach and files

| File | Status | Contents |
|---|---|---|
| `src/db/schema.ts` | changed | All tables, enums, constraints and Drizzle `relations()` above |
| `src/db/client.ts` | changed | `drizzle(client, { schema })` |
| `src/lib/slug.ts` | new | `slugify(text)`: NFD normalize, `đ/Đ` → `d`, strip marks, lowercase, non-alphanumerics → `-`, trim; `isValidSlug(slug)` |
| `drizzle/0000_*.sql` | new, generated | First migration |
| `scripts/seed.ts` | new | Sample data, since 2026-12-02 realistic: text in `scripts/seed-content.ts` (7 categories, Travel with 3 regional subcategories; 5 authors; 6 tags; 21 published articles in both languages plus fixtures), 24 photos from Wikimedia Commons in `scripts/seed-media/` (credits in `manifest.json`). Test fixtures: one article published in both languages with an old English slug in history, one published in Vietnamese with an English draft, one Vietnamese-only draft; Travel holds 13 published articles so its category page paginates. Wipes content tables first. Refuses to run unless `DATABASE_URL` points at `localhost`. Run with `node scripts/seed.ts` (Node 24 runs TypeScript natively; no new dependency). |
| `vitest.config.mts`, `src/lib/slug.test.ts`, `src/db/schema.test.ts` | new | See *Verification* |
| `package.json` | changed | `test`, `test:watch`, `db:seed` scripts; `vitest` dev dependency |
| `drizzle.config.ts` | changed | Loads `.env.local` when `DATABASE_URL` isn't set |
| `tsconfig.json` | changed | `allowImportingTsExtensions` (the seed script imports `schema.ts` directly) |
| `AGENTS.md` | changed | `pnpm test` / `pnpm db:seed` in *Commands*; remove "no test runner" line |

Rejected alternative: **JSON columns for translations** (`title: {vi, en}` on one row).
Fewer tables, but per-locale uniqueness of slugs and per-locale publishing can't be
expressed as database constraints, and every query has to dig into JSON.

## Migration

First migration on an empty database: no existing rows, nothing to backfill. Safe to
run before any code that uses it. Production doesn't exist yet.

## Data flow and caching (contract for later features)

This feature adds no pages, so no cache tags are attached yet. It fixes the tag
names later features must use, and which writes must revalidate what:

| Write | Revalidates |
|---|---|
| article or its translation | `article:<id>`, `category:<category_id>`, `home`, `locale:<locale>`, every `tag:<id>` and `author:<id>` it has, **and `revalidatePath` for each of its URLs** (reading-pages: cached 404s carry no tags) |
| category or its translation | `category:<id>`, its parent's tag, `nav` (menus) |
| author | `author:<id>` (article pages show bylines, so they also carry `author:<id>`) |
| tag | `tag:<id>` |
| media alt/caption | `media:<id>` (pages showing the image carry that tag) |

## Runtime and performance

- **Bundle:** measured with `pnpm check:size`: 1,062 KiB → **1,066 KiB** gzipped (+4 KiB).
- **CPU:** pages read `body_html` directly; no rich-text conversion per request.
- Vitest and the seed script are dev-only and never enter the Worker.

## Error handling

- Constraint violations (duplicate slug, bad slug format, publishing without
  `published_at`) surface as database errors; the admin feature turns them into form
  messages. The admin's save function catches `unique_violation` on (`locale`, `slug`)
  and reports "this slug is already used".
- Deleting a category that still has articles, or media in use, fails with a foreign
  key error; the admin reports what still references it.

## Verification

- **`src/lib/slug.test.ts`** (Vitest, unit): Vietnamese → ASCII cases (`Phở bò Nam Định`
  → `pho-bo-nam-dinh`, `ĐÀ LẠT` → `da-lat`), punctuation and repeated separators,
  empty and symbol-only input, `isValidSlug` accepts/rejects.
- **`src/db/schema.test.ts`** (Vitest, integration against local Docker Postgres, in a
  transaction rolled back after each test):
  - duplicate (`locale`, `slug`) is rejected; same slug in the other locale is allowed;
  - malformed slug (`Hà-Nội`, `a--b`, `-a`) is rejected;
  - `published` without `published_at` is rejected;
  - deleting a category with articles fails; deleting an article removes its
    translations, slug history and join rows;
  - a category can't be its own parent.
  Skipped with a clear message when the local database isn't running.
- `pnpm db:migrate` on a fresh database, then `pnpm db:seed`, then `pnpm typecheck`,
  `pnpm lint`, `pnpm build`, `pnpm check:size`.

## Manual checks

- Open `pnpm db:studio` after seeding and confirm the sample data reads sensibly: the
  Vietnamese-only draft has no `en` row, the nested category shows its parent.

## Observed Technical Debt

1. Running `scripts/seed.ts` prints a Node `MODULE_TYPELESS_PACKAGE_JSON` warning,
   because `package.json` has no `"type": "module"`. Harmless; adding `type: module`
   affects how every config file is loaded, so it wasn't changed here.
2. ~~Images used *inside* article bodies aren't tracked as references.~~ **Resolved** by
   the media library: `article_media` records body usage on every save and blocks deleting
   a photo in use (docs/features/media-library/design.md, D7).
