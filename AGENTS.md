# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, etc.) working in this repository.
`CLAUDE.md` imports this file; keep project rules here, not there.

## What this project is

A bilingual (Vietnamese / English) online magazine about culture, travel, food,
history and the arts, in the style of a long-form editorial publication. Editors
write and publish articles in a small custom admin at `/admin`; readers browse by
category, read long-form features with large photography, search, share, and switch
language.

**Status:** live at https://e-magazine.gaovanthet555.workers.dev with sample data,
hidden from search engines (`docs/features/deployment/design.md`). Reading pages and
content model are done. The admin (`docs/features/admin/design.md`) is deployed at
`/admin`. The media library (`docs/features/media-library/design.md`) works locally and
is not deployed yet.

## Hard constraint: Cloudflare Workers **Free** plan

The project must run on the Workers Free plan. Every decision answers to these limits
(checked against Cloudflare's docs on 2026-12-02; re-check before relying on a number):

| Limit (Free plan) | Value | How we stay under it |
|---|---|---|
| **CPU time per request** | **10 ms** | The main budget. Public pages are cached; pages render stored HTML; no per-request rich-text conversion. |
| Worker startup time | 1 second | Keep server dependencies lean; a bigger bundle starts slower. |
| Worker size | 64 MiB **uncompressed** (no compressed limit) | Not a practical constraint (~7 MiB today). |
| Requests | 100,000 / day | Static assets are served separately and don't count. |

- **Measured in production (2026-12-02):** cache hit 4–8 ms CPU; uncached page render
  33–60 ms; fresh instance (startup) 100–211 ms. No request was cut off. **Decision: stay
  on the Free plan** and accept occasional over-limit renders, watching the dashboard
  for error 1102. Admin requests always render, so keep their server work minimal.
- **After the magazine redesign (same day):** pages are 105–156 KB and even cached hits
  take 11–22 ms CPU (uncached 340–760 ms), mostly because of the menu panels. Accepted for
  now; known issue with fixes in `docs/features/reading-pages/design.md` (Observed
  Technical Debt 4). Don't make pages bigger without measuring.
- **CPU is the budget that matters.** Anything that renders on a request (admin
  pages, uncached page renders) must stay well under 10 ms. Heavy work goes in the
  browser (the rich-text editor) or happens once at save time (HTML sanitizing).
- **Size**: `pnpm check:size` prints `Total Upload` (the uncompressed size, which is
  what counts) and gzip (for reference only). Report the change when adding a
  server-side dependency, mainly for its effect on startup time.
- Earlier versions of this file claimed a 3 MiB compressed limit. That was wrong
  and is why Payload CMS was ruled out; the 10 ms CPU limit still rules it out for
  the admin on the Free plan.
- Don't add a dependency that duplicates the stack below. Ask first.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript `strict`. **Cache Components off** (see *Caching*) |
| Hosting | Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`) |
| Database | PostgreSQL: Neon in production via **Hyperdrive**; Docker locally (port **54329**) |
| ORM / migrations | Drizzle ORM + `postgres` (postgres.js); `drizzle-kit` for migrations |
| Admin auth | One account: `ADMIN_USERNAME` var + `ADMIN_PASSWORD_HASH` (PBKDF2) and `SESSION_SECRET` Worker secrets; signed session cookie |
| Rich-text editor | Tiptap, client-side only, in the admin |
| Article bodies | Sanitized HTML, produced once at save time, stored per locale |
| Media | Cloudflare R2 bucket `e-magazine-media`: the browser resizes to 480/960/1600/2400 px WebP, uploads each size through the Worker (`PUT /admin/media/upload/...`); served by the Worker at `/media/...` with `srcset` |
| i18n | Plain dictionaries (`src/messages/{vi,en}.json` + `src/lib/i18n.ts`) for UI strings; per-locale rows in the database for content |
| Styling | Tailwind CSS 4 |
| Search | PostgreSQL full-text search with `unaccent` |
| Package manager | pnpm, `nodeLinker: hoisted` (see *Windows*) |

## Repository layout

```
src/
  app/
    route.ts           `/` → `/vi` or `/en` (no proxy/middleware)
    [locale]/          public site: home, article (`[slug]`), category, author, tag
    sitemap.ts, robots.ts
    api/health/        liveness check (app + database)
    media/[...path]/   public images from R2 (immutable caching)
    admin/             admin (own root layout, never cached): login, articles, categories, authors, tags, preview
      actions.ts       all Server Actions; each calls requireAdminAction() first
  components/          page building blocks; LanguageSwitcher is the only client component
  db/
    client.ts          getDb(): per-request Drizzle client (Hyperdrive or DATABASE_URL)
    schema.ts          Drizzle schema: articles, translations, categories, authors, tags, media
    schema.test.ts     database constraint tests (local Docker Postgres)
  lib/
    queries/public.ts  published-only queries (take a db or transaction; tested)
    queries/index.ts   cached wrappers used by pages: cache tags live here
    env.ts             runtime config from the Cloudflare context
    i18n.ts, locales.ts, slug.ts, seo.ts, media.ts, paging.ts
  messages/            UI strings: vi.json, en.json (identical keys, tested)
e2e/                   Playwright tests (run against pnpm preview)
drizzle/               generated SQL migrations (committed)
scripts/seed.ts        sample data (`pnpm db:seed`); text in seed-content.ts, photos in seed-media/ (Wikimedia Commons, credited)
docs/features/<name>/design.md   feature design docs (see the feature-spec skill)
wrangler.jsonc         Cloudflare bindings
open-next.config.ts    OpenNext cache configuration
docker-compose.yml     local Postgres
```

## Commands

| Command | Purpose |
|---|---|
| `pnpm db:up` | Start local Postgres (Docker, `localhost:54329`) |
| `pnpm dev` | Next.js dev server (Node runtime), reads `.dev.vars` |
| `pnpm preview` | Build and run in the real Workers runtime locally (port 8787), reads `.dev.vars` |
| `pnpm build` | Next.js production build |
| `pnpm check:size` | Workers build + `wrangler deploy --dry-run`; prints the Worker size (`Total Upload` is what counts) |
| `pnpm typecheck` | `next typegen` + `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm db:generate` | Generate a SQL migration from `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to `DATABASE_URL` |
| `pnpm db:seed` | Replace local content with sample data (refuses non-local databases). Includes the demo articles the tests need; `--no-demo` leaves them out, as production does |
| `pnpm db:studio` | Drizzle Studio (local DB browser) |
| `pnpm test` | Vitest: unit + database tests (need `pnpm db:up` + `pnpm db:migrate`, otherwise skipped with a warning) |
| `pnpm test:e2e` | Playwright against a fresh `pnpm preview` (needs `pnpm db:seed`; port 8787 free; admin tests need `E2E_ADMIN_PASSWORD` in `.dev.vars`) |
| `pnpm cf-typegen` | Regenerate `cloudflare-env.d.ts` after changing `wrangler.jsonc` |
| `pnpm measure <url>` | Cold/warm timing and cache headers per page type |
| `pnpm db:migrate:prod` | Apply migrations to production (reads `.prod.vars`) |
| `pnpm db:seed:prod --yes` | Wipe production content and load the Khuổi Hoa sample data, without the demo articles (refused once `SITE_INDEXING` is `on`) |
| `pnpm admin:set-password [--local] [--rotate-session]` | Hash `.admin-password` (gitignored; delete after) into `.dev.vars`, or into the Worker secrets |
| `pnpm deploy` | Build and deploy the production Worker |

If the database tests print "skipped", say so; don't report them as passed.

Before reporting work as done: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`,
`pnpm test:e2e` for anything reader-facing, and for
anything server-side, `pnpm preview` and exercise it. Something that only works in
`pnpm dev` is not done: Workers-only failures (Node APIs, bundle size, hangs) appear
only in `pnpm preview`.

## Rules

### Database
- `src/db/schema.ts` is the schema. Change it → `pnpm db:generate` → commit the
  migration in `drizzle/` in the same change.
- Never run `drizzle-kit push` against a shared or production database. Migrations only.
- Never edit a migration that has been merged; write a new one.
- Slugs: always generate with `slugify()` from `src/lib/slug.ts`. Its pattern and the
  database check constraints must stay identical.
- Translatable text goes in the entity's `*_translations` table, one row per locale.
- The Postgres client needs `max` > 1: concurrent queries on one connection hang
  through Hyperdrive in production (see deployment design).
- **Never run more than 5 queries at once in one request** (the client's `max`), counting
  the layout's queries too. Extra ones are pipelined and the page hangs in production only
  (local Postgres is fine). Never `Promise.all` over a list that grows with the data (one
  query per category, per tag…); write one query instead (see `getHome`).
- Use `getDb()` per request. Never keep a database client in module scope: Workers
  must not share I/O objects across requests.

### Production and deploys
- One environment: production (`wrangler.jsonc`, Worker `e-magazine`). Local dev uses
  the same file; Wrangler simulates R2, D1 and Durable Objects locally.
- **Agents never run `pnpm deploy`, `pnpm db:migrate:prod`, `pnpm db:seed:prod` or any
  `wrangler` command that creates, changes or deletes Cloudflare resources without the
  user's explicit approval in the current conversation.** Show the exact command first.
- The production connection string lives only in `.prod.vars` (gitignored). Never print
  it, never put it in a command line, never ask the user to paste it into the chat.
- Order: `pnpm db:migrate:prod` before `pnpm deploy`. A deploy starts a fresh page cache.
- `SITE_INDEXING=off` (in `wrangler.jsonc` `vars`) hides the site from search engines
  (`robots.txt` disallow + `X-Robots-Tag` from `worker.ts`). It stays off while the site
  holds sample data.
- `worker.ts` wraps the generated `.open-next/worker.js` and must keep re-exporting
  `DOQueueHandler`.

### Caching (important on the Free plan)
- **Cache Components (`cacheComponents`, `'use cache'`) are disabled.** The OpenNext
  adapter doesn't support them yet; with them on, pages hang in the Workers runtime.
  Use the standard model: `export const revalidate`, `unstable_cache` / fetch tags, and
  `revalidateTag` / `revalidatePath` after an admin save. Re-check when
  opennextjs-cloudflare PR #1318 ships.
- Page cache: R2 (pages) + D1 (tags) + Durable Object queue (time-based refresh), as in
  `open-next.config.ts`. Locally these are simulated and persist in `.wrangler/`.
- Hyperdrive query caching is **disabled** on purpose: it would feed stale rows into
  pages regenerated after an edit.
- Every public query is tagged (`article:<id>`, `category:<id>`, `home`, per locale),
  and every admin write revalidates the tags it affects. An untagged query or a write
  without revalidation means published edits silently don't appear.

### Admin and security (docs/features/admin/design.md)
- **Every admin page calls `requireAdminPage()` and every Server Action calls
  `requireAdminAction()` first.** A layout check alone is not enough: Server Actions can
  be POSTed directly. An e2e test replays an action without the cookie.
- The session cookie is `__Host-admin_session`. Every `cookies().set` for it, including
  clearing it, must pass `httpOnly, secure, sameSite: "strict", path: "/"`: browsers ignore
  changes to `__Host-` cookies without them (`cookies().delete()` silently fails).
- Login fails closed when `ADMIN_PASSWORD_HASH` or `SESSION_SECRET` is missing, and is
  rate-limited through the `admin_login_attempts` table.
- Article HTML is **never parsed or accepted from the browser**: the server renders it
  from the Tiptap JSON with an allow-list (`src/lib/richtext/render.ts`). Adding a node
  or mark means adding it there, with tests. Embeds trust only an id: `youtube` nodes
  render an iframe from `www.youtube-nocookie.com/embed/<11-char id>` and nothing else.
- Timestamps that queries compare with `now()` (like `published_at`) are set with the
  database clock (`sql` template `now()`), never the Worker's `new Date()`.
- Saves invalidate with `updateTag` + `revalidatePath` for old **and** new values. The
  tag write lands ~0.3 s after the response, so tests poll briefly.
- Drafts and unpublished articles are never readable by public routes; the preview is
  admin-only and uncached.
- Route handlers that write (the media upload route) check the session **and** the
  `Origin` with `adminSessionForRoute()`: they get no built-in Origin check.
- Uploaded bytes are checked by `sniffImage()` (real WebP/JPEG, width as claimed) before
  they reach R2; objects are never overwritten. No SVG upload. Body images are rendered from
  the media row by id only (`image` node in the renderer); `article_media` records usage
  and blocks deleting a photo in use.

### Runtime constraints (Workers)
- No native Node modules (`sharp`, `canvas`, native `bcrypt`). Check before adding a dependency.
- No filesystem writes at runtime. Uploads go to R2.
- **Configuration: `.dev.vars` only. Never create `.env` or `.env.local`**: OpenNext
  bundles them into the Worker, where they override real Worker variables in
  production. Read variables with `appEnv()` from `src/lib/env.ts`, not `process.env`.
- Secrets: `wrangler secret put` in production; `.dev.vars` locally (gitignored;
  `.dev.vars.example` is the committed template).

### Languages (Vietnamese + English)
- Locales `vi` (default) and `en`. Every public URL is locale-prefixed: `/vi/...`, `/en/...`.
  `/` redirects by cookie, then `Accept-Language`, then default.
- Translatable content (title, excerpt, body, SEO fields, category names, slug) lives
  in per-locale rows, so each language has its own slug and URL.
- UI strings come from `src/messages/{vi,en}.json` via `getMessages(locale)`. No
  hard-coded reader-facing text in components; add every new key to both files (a
  test checks they match).
- The language switcher links to the **same document** in the other locale (by id,
  not by guessing the slug). Pages emit `hreflang` alternates; sitemaps are per locale.
- Never strip diacritics from displayed text. Slugs are ASCII (diacritics transliterated).

### URLs
- Articles: `/{locale}/{slug}`. Categories, authors, tags: `/{locale}/category|author|tag/{slug}`
  (English path words in both languages; flat category URLs). Pagination: `/page/{n}`
  for n ≥ 2, never query strings (they make pages uncacheable).
- Article slugs may not be route words: check `isReservedSlug()` (`src/lib/slug.ts`).
- No `proxy.ts` / middleware: in Next.js 16 it runs on the Node.js runtime, which
  OpenNext supports only experimentally.
- Every page route exports `generateStaticParams() { return [] }` and `revalidate`, so
  it is cached on first request and builds never need a database.

### SEO
- Every public page sets `generateMetadata`: title, description, canonical, Open Graph
  image. Articles emit `Article` JSON-LD.
- Slugs are public URLs: changing one requires a redirect. Breaking published links is a bug.

### Windows
- Stop local servers fully: killing `workerd.exe` alone isn't enough, the parent
  `wrangler dev` Node process restarts it. A leftover server on 8787 serves stale
  builds (Playwright refuses to reuse one for that reason).
- OpenNext copies files using symlinks, which Windows blocks for normal users;
  `nodeLinker: hoisted` in `pnpm-workspace.yaml` avoids that. Don't remove it.
- OpenNext warns it is "not fully compatible with Windows". If a build fails
  unpredictably, retry in WSL before debugging the code.

### Out of scope (for now)
Print-issue archive, comments, newsletter, paywall, ads. Don't add them, or
scaffolding for them, unless asked.

## Design docs

Changes to the database schema, URL structure, caching/revalidation, admin access,
a new Cloudflare binding, or a new reader/editor capability go through the
`feature-spec` skill (`.claude/skills/feature-spec/SKILL.md`): write or amend
`docs/features/<name>/design.md` and wait for approval before implementing.

## Git

- Don't commit, push, or open PRs without explicit permission from the user in the
  current conversation. Approval of a design is not permission to commit.
- Never commit secrets, `.env*`, `.dev.vars`, or `.claude/settings.local.json`.
- Commit messages: imperative mood, short subject line, body explaining why.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
