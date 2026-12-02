# Reading pages

The public, reader-facing site: language routing and switcher, home, article,
category, author and tag pages, SEO metadata, sitemap and robots. Built on the
content model (`docs/features/content-model/design.md`) and its seed data.

Status: **implemented** (approved 2026-12-02; Q1–Q4 answered with the recommendations).

### Changes made during implementation

- **Configuration comes from `.dev.vars` only; `.env.local` is gone.** OpenNext copies
  `.env` / `.env.local` into the Worker bundle, where they override real Worker
  variables (found when canonical URLs showed `.env.local`'s value). App code reads
  variables through `src/lib/env.ts` (`getCloudflareContext().env`); Node scripts
  (migrations, seed, tests) load `.dev.vars` directly.
- **Mobile menu is a native `<details>` element**, so the language switcher is the
  only client component (D16).
- **Publishing must also call `revalidatePath`** for the article's URLs: a URL visited
  while the article was still unpublished is cached as a 404, and that 404 carries no
  tags. Recorded here for the admin feature.
- **`pnpm typecheck` runs `next typegen` first**, so generated route types are never stale.
- **Article markup lives in `src/components/ArticleView.tsx`** (moved there by the admin
  feature), shared by the public article page and the admin draft preview.

Not in this feature: the admin, media upload / image resizing, search, homepage
curation (featured stories), RSS, the writable page cache and deployment.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **No `proxy.ts` (middleware).** In Next.js 16 proxy always runs on the Node.js runtime, which the OpenNext Cloudflare adapter calls *experimental*. Instead, `/` is a tiny route handler that redirects to `/vi` or `/en`; every other public URL already starts with a locale. | Avoids an unsupported runtime path. Costs nothing: only `/` needs language detection. |
| D2 | **Language choice for `/`**: `locale` cookie (set when the reader uses the switcher), then the browser's `Accept-Language`, then `vi`. Redirect is `307` (temporary) so search engines index `/vi` and `/en` themselves. | Readers who chose a language keep it; first-time visitors get their browser's language. |
| D3 | **Article URLs: `/{locale}/{slug}`**, e.g. `/vi/hoi-an-ve-dem`, `/en/hoi-an-by-night`. See Q1 for the alternatives. | Shortest; matches the reference site; moving an article to another category never changes its URL. |
| D4 | **Reserved slugs.** Because articles sit at the top level, an article slug may not be one of the route words: `category`, `author`, `tag`, `page`, `search`, `api`, `admin`, `sitemap`, `rss`. `RESERVED_SLUGS` + `isReservedSlug()` go in `src/lib/slug.ts`; the admin feature must reject them on save. (Next.js routes static folders before dynamic ones, so a clash would make the article unreachable, not break the route.) | Keeps D3 safe. |
| D5 | **Other routes use English path words in both languages**: `/vi/category/du-lich`, `/vi/author/nguyen-van-an`, `/vi/tag/di-san`. Only the slugs are translated. See Q2. | Translated path words (`/vi/chuyen-muc/...`) need a rewrite layer, which without proxy means duplicate route folders. |
| D6 | **Category URLs are flat** (`/vi/category/mien-trung`, not `/vi/category/du-lich/mien-trung`). Breadcrumbs still show *Du lịch › Miền Trung*. A parent category's page lists its own articles **and** its subcategories' articles. | Category slugs are already unique per language, and moving a subcategory under another parent doesn't break its URL. |
| D7 | **Pagination in the path**: `/vi/category/du-lich/page/2`. 12 articles per page. Page 1 has no `/page/1` (that URL redirects to the plain one). | Query strings (`?page=2`) would make the page dynamic and uncacheable in this Next.js setup. |
| D8 | **Only published translations are public**: `status = 'published' AND published_at <= now()`. Every public query goes through `src/lib/queries/`, which applies this filter in one place. | One place to get draft visibility right; tested. |
| D9 | **Old slugs redirect** (`308`) via `article_slug_history`: if `/en/hoi-an-at-night` isn't a current slug but is in history, redirect to `/en/hoi-an-by-night`. | Content-model D5; keeps shared links alive. |
| D10 | **Language switcher** (header, every page) links to the **same content** in the other language when that translation is published. If it isn't (e.g. a Vietnamese-only article), the option links to the other language's home page and shows "Not available in English" / "Chưa có bản tiếng Việt". Clicking it sets the `locale` cookie. | Resolves the earlier open question; the reader is never sent to a 404. |
| D11 | **UI strings: plain dictionaries, not `next-intl`.** `src/messages/vi.json` / `en.json`, a typed `getMessages(locale)` loaded in server components; dates formatted with the built-in `Intl.DateTimeFormat`. | We have a few dozen strings and no plurals worth a library. Adds no dependency and nothing to the bundle. **Changes `AGENTS.md`**, which names `next-intl`. |
| D12 | **Caching**: every query is wrapped in `unstable_cache` with the tags fixed by the content-model doc (`article:<id>`, `category:<id>`, `author:<id>`, `tag:<id>`, `home`, `nav`, plus `locale:<vi|en>` lists). Pages render on first request and are then cached (ISR: `generateStaticParams` returns `[]`, so the build never needs a database). Safety net: `revalidate = 86400` (one day) in case a tag revalidation is ever missed. | Matches the tag contract the admin will revalidate. Building without a database keeps CI and deploys simple. |
| D13 | **Locally, nothing is cached yet.** The current incremental cache is read-only (see `AGENTS.md`), so in `pnpm preview` every visit renders from the database. That's fine for development; the deploy feature adds the writable cache and checks the Free-plan KV write budget against the one-day safety net. | Stated so nobody mistakes it for a bug. |
| D14 | **Images: plain URLs for now.** `mediaUrl(r2Key)` joins `MEDIA_BASE_URL` and the key. Locally that's `/dev-media`, served from `public/dev-media/` with placeholder SVGs; the seed data's keys change from `.jpg` to `.svg` to match. `next/image` with `unoptimized` gives correct `width`/`height` (no layout shift). Real R2 + resizing come in the media feature. **Superseded** by the media library (D4, D5): `MEDIA_BASE_URL=/media`, images in R2, `srcset`. | Pages can show images today without R2. |
| D15 | **Visual direction: clean editorial.** Serif headlines (**Noto Serif**), sans body text (**Be Vietnam Pro**), both with full Vietnamese diacritic support, loaded via `next/font` (self-hosted, no Google request at runtime). Warm off-white background, near-black text, one accent colour, generous whitespace, large hero images, article text column ~68 characters wide. Article body styled with `@tailwindcss/typography` (CSS only; no bundle impact). | A starting point that suits long-form photography. Easy to restyle later: styling is exempt from the design gate. |
| D16 | **No `'use client'` except** the language switcher (sets the cookie) and the mobile menu toggle. Everything else is a server component. | Keeps browser JavaScript and hydration cost minimal. |

### Open questions

**Q1. Article URL pattern.** I chose `/{locale}/{slug}` (D3). The alternatives:
- `/vi/du-lich/hoi-an-ve-dem` (category in the URL): reads well, but changes when an
  article moves category (slug history would need to track category moves too: more
  work, about half a day).
- `/vi/bai-viet/hoi-an-ve-dem` + `/en/article/hoi-an-by-night` (fixed prefix): never
  clashes, so no reserved slugs; translated prefixes have the same cost as Q2.
  `/vi/article/...` in both languages costs nothing extra.

**Q2. English path words in Vietnamese URLs** (`/vi/category/du-lich`) — acceptable?
Translating them (`/vi/chuyen-muc/du-lich`, `/vi/tac-gia/...`) means duplicate route
folders per language or a proxy layer (D1). About half a day, plus ongoing duplication.
Recommendation: accept English path words; the slugs carry the language.

**Q3. Add Playwright now** for end-to-end checks (switcher lands on the same article,
old slug redirects, drafts 404)? Dev-only, but downloads a browser (~150 MB). The
alternative is route tests that call page handlers without a browser, which can't check
the switcher's cookie. Recommendation: yes, Chromium only.

**Q4. Home page content until curation exists.** Proposed: the newest published article
as the lead story, then the next 12 newest, then one row per top-level category (3
newest each). No pagination on home: older articles are reached through categories.
OK for now?

---

## Existing architecture involved

- `src/db/schema.ts`, `src/db/client.ts` (`getDb()`): read through new query functions.
- `src/lib/slug.ts`: gains `RESERVED_SLUGS` / `isReservedSlug()`.
- `src/app/layout.tsx`, `src/app/page.tsx`: the create-next-app template. **Replaced**:
  the root layout moves to `src/app/[locale]/layout.tsx` (so `<html lang>` is right
  per language) and `/` becomes a route handler.
- `src/app/api/health/route.ts`: unchanged; route handlers don't need a layout.
- `scripts/seed.ts`: media keys `.jpg` → `.svg`, MIME type `image/svg+xml`.
- `open-next.config.ts`: unchanged (read-only cache, see D13).

## Routes

| URL | File | Notes |
|---|---|---|
| `/` | `src/app/route.ts` | 307 → `/vi` or `/en` (D2) |
| `/{locale}` | `src/app/[locale]/page.tsx` | home (Q4) |
| `/{locale}/{slug}` | `src/app/[locale]/[slug]/page.tsx` | article; old slug → 308 (D9) |
| `/{locale}/category/{slug}` | `src/app/[locale]/category/[slug]/page.tsx` | list, 12 per page |
| `/{locale}/category/{slug}/page/{n}` | `…/category/[slug]/page/[n]/page.tsx` | `n ≥ 2`; `n = 1` → redirect |
| `/{locale}/author/{slug}` | `src/app/[locale]/author/[slug]/page.tsx` | bio + list (+ `/page/{n}`) |
| `/{locale}/tag/{slug}` | `src/app/[locale]/tag/[slug]/page.tsx` | list (+ `/page/{n}`) |
| `/sitemap.xml` | `src/app/sitemap.ts` | every published translation, with `alternates.languages` |
| `/robots.txt` | `src/app/robots.ts` | allow all; disallow `/api/`, `/admin/`; points to sitemap |
| anything else | `src/app/[locale]/not-found.tsx` | an unknown first segment (e.g. `/foo`) is treated as an invalid locale → 404 in the default language |

`[locale]` is validated with `hasLocale()`; anything other than `vi`/`en` → 404.

## Files

| File | Status | Contents |
|---|---|---|
| `src/app/route.ts` | new | `/` redirect, using `pickLocale()` |
| `src/app/[locale]/layout.tsx` | new | `<html lang>`, fonts, header (logo, category nav, switcher), footer |
| `src/app/[locale]/…/page.tsx` | new | pages in the table above |
| `src/app/[locale]/not-found.tsx` | new | 404 |
| `src/app/sitemap.ts`, `src/app/robots.ts` | new | |
| `src/app/layout.tsx`, `src/app/page.tsx` | **removed** | template files |
| `src/lib/i18n.ts` | new | `hasLocale()`, `pickLocale(cookie, acceptLanguage)`, `getMessages(locale)`, `formatDate(date, locale)`, `localeAlternates()` |
| `src/messages/vi.json`, `en.json` | new | UI strings (same keys; type-checked) |
| `src/lib/queries/*.ts` | new | `getArticle`, `getArticleBySlugHistory`, `listArticles({ categoryId \| authorId \| tagId, page })`, `getCategory`, `getNavCategories`, `getAuthor`, `getTag`, `getHome`, `listSitemapEntries`, all published-only (D8), cached with tags (D12) |
| `src/lib/media.ts` | new | `mediaUrl(r2Key)` |
| `src/lib/seo.ts` | new | metadata builders, canonical + `hreflang`, `Article` JSON-LD |
| `src/components/*` | new | `ArticleCard`, `ArticleList`, `Pagination`, `Breadcrumbs`, `LanguageSwitcher` (client), `MobileMenu` (client), `Byline` |
| `public/dev-media/seed/*.svg` | new | placeholder images for seed data |
| `.dev.vars.example` | changed | `MEDIA_BASE_URL=/dev-media` |
| `package.json` | changed | `@tailwindcss/typography` (dev); Playwright if Q3 = yes |
| `AGENTS.md`, `README.md` | changed | D11 (no `next-intl`), URL rules, reserved slugs |

## Data flow and caching

```mermaid
flowchart LR
  R[Request /vi/hoi-an-ve-dem] --> P["[locale]/[slug]/page.tsx"]
  P --> Q[queries/getArticle]
  Q -->|cache hit| C[(Incremental cache)]
  Q -->|miss| DB[(Postgres)]
  Q -. tags: article:1, category:2, author:1, tag:1, media:1 .-> C
```

- Each page calls one or two query functions; each returns plain serialisable data
  (no Drizzle objects), so `unstable_cache` can store it.
- An article page fetches: the translation (by locale + slug), its shared article row,
  category with parent (breadcrumb), authors in order, tags, hero media with alt text
  in this language, and which other locales have a published translation (for the
  switcher and `hreflang`). This is **one relational query** (`db.query.articles.findFirst`
  with `with: …`), not one query per piece.
- Related articles (bottom of the article page): 4 newest published in the same category,
  excluding the current one.
- Tags attached per query follow the content-model contract; lists also carry
  `locale:<locale>` so publishing any article can refresh lists in that language.

## SEO

- `generateMetadata` on every page: title (`seo_title` → `title`), description
  (`seo_description` → `excerpt`), canonical URL, Open Graph + Twitter card with the hero image.
- `alternates.languages` (`hreflang`) lists **only** published translations, plus
  `x-default` → the Vietnamese URL when it exists.
- Article pages emit `Article` JSON-LD (headline, image, datePublished, dateModified,
  author names, inLanguage).
- `NEXT_PUBLIC_SITE_URL` (new env var) builds absolute URLs for canonical, OG and sitemap.

## Runtime and performance

- **Bundle**: 1,066 KiB → **1,522 KiB** gzipped (+456 KiB; the estimate of under
  +200 KiB was wrong). Most of the growth is duplication, not page code: Turbopack
  puts a separate copy of the shared server code (Drizzle, postgres.js, queries,
  components) into several chunks. See *Observed Technical Debt*.
- **CPU**: pages render stored HTML (`body_html`) and do one or two queries; no
  per-request transformations. Real CPU numbers need the deployed Worker (deploy feature).
- **Browser JS**: two small client components (D16).
- `body_html` is rendered with `dangerouslySetInnerHTML`. It is trusted **only**
  because the admin sanitizes it on save (`AGENTS.md`). Seed data is plain `<p>` text.

## Error handling

- Invalid locale, unknown slug, unpublished translation, or a page number past the end → 404.
- A published article whose category has no translation in this locale: the breadcrumb
  falls back to the other language's name rather than failing the page.
- Missing hero image: the article renders without one; cards use a neutral placeholder.
- Database unreachable: the page errors (Next.js error page); cached pages keep serving
  once the writable cache exists.

## Verification

- **Vitest, unit** (`src/lib/i18n.test.ts`): `pickLocale` (cookie wins; `en-US,en;q=0.9`
  → `en`; `fr` → `vi`; malformed header → `vi`), `isReservedSlug`, `formatDate` in both
  languages, message files have identical keys.
- **Vitest, database** (`src/lib/queries/queries.test.ts`, against seed-like rows in a
  rolled-back transaction): drafts and future `published_at` never returned; English
  list excludes the article whose English is a draft; parent category list includes
  subcategory articles; slug-history lookup finds the current slug; available-locales
  list excludes unpublished translations; pagination boundaries.
  *Note:* query functions take the db as a parameter so tests can pass a transaction;
  the cached wrappers are thin and not tested directly.
- **Playwright** (if Q3 = yes; against `pnpm preview`): `/` redirects by
  `Accept-Language` and by cookie; switcher on a bilingual article lands on its
  translation; switcher on the Vietnamese-only article lands on `/en`; old slug 308s;
  draft URL 404s; category page 2 exists, page 1 redirects.
- `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm check:size`, and manual browsing in
  `pnpm preview`.

## Manual checks

- The look on mobile and desktop: home, article, category. Do headlines, Vietnamese
  diacritics and long titles read well?
- Language switcher placement and wording.
- Paste an article URL into a social-preview checker after deploy (needs a public URL;
  deferred to the deploy feature).

## Observed Technical Debt

1. **Duplicated server code in the Worker bundle.** Turbopack emits the database
   layer and shared modules into several near-identical chunks (two page chunks of
   ~100 KiB gzipped each, plus route-handler chunks), so they are counted 3–4 times.
   Possible fix to measure: build with webpack (`next build --webpack`, which needs
   Tailwind via PostCSS instead of the Turbopack loader). Low priority: the Free plan
   has no compressed size limit (64 MiB uncompressed; the bundle is ~7 MiB), so this
   matters only for startup time. (The 3 MiB limit assumed when this was written was wrong.)
2. **Language cookie is only saved once JavaScript has loaded.** A reader who clicks
   the switcher in the first moment after page load navigates correctly, but `/` won't
   remember the choice. Minor; a server-side redirect endpoint would remove it.
3. **Locally every visit hits the database** (read-only incremental cache, D13). Fixed
   by the deploy feature's writable cache.
