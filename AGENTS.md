# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, etc.) working in this repository.
`CLAUDE.md` imports this file; keep project rules here, not there.

## What this project is

A bilingual (Vietnamese / English) online magazine about culture, travel, food,
history and the arts, in the style of a long-form editorial publication. Editors
write and publish articles in a small custom admin at `/admin`; readers browse by
category, read long-form features with large photography, search, share, and switch
language.

**Status:** Next.js runs on Cloudflare Workers (locally) and reaches Postgres through
Drizzle (`/api/health`). The content model is in place
(`docs/features/content-model/design.md`). No public pages or admin yet; those go
through the `feature-spec` skill first.

## Hard constraint: Cloudflare Workers **Free** plan

The project must run on the Workers Free plan. Every decision answers to these limits:

| Limit (Free plan) | Value | How we stay under it |
|---|---|---|
| Worker bundle size | **3 MiB gzipped** | Small server dependencies only. Measure with `pnpm check:size`. |
| CPU time per request | **10 ms** | Public pages are cached; rendering stored HTML, not converting rich text per request. |
| Requests | 100,000 / day | Static assets are served separately and don't count. |

- **Bundle budget.** Currently **~1,066 KiB gzipped** (Next.js + Drizzle + postgres.js +
  schema, measured 2026-12-02). Any new **server-side** dependency: run `pnpm check:size`
  before and after and report the difference. Over ~2.5 MiB, stop and ask.
- Client-only code (browser JavaScript, CSS, fonts, images) does **not** count toward
  the Worker limit, which is why heavy UI like the rich-text editor lives in the browser.
- Don't add a dependency that duplicates the stack below. Ask first.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript `strict`. **Cache Components off** (see *Caching*) |
| Hosting | Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`) |
| Database | PostgreSQL: Neon in production via **Hyperdrive**; Docker locally (port **54329**) |
| ORM / migrations | Drizzle ORM + `postgres` (postgres.js); `drizzle-kit` for migrations |
| Admin auth | **Cloudflare Access** in front of `/admin` (no auth code in the app bundle) |
| Rich-text editor | Tiptap, client-side only, in the admin |
| Article bodies | Sanitized HTML, produced once at save time, stored per locale |
| Media | Cloudflare R2 (browser uploads straight to R2 via signed URL) + Cloudflare Images resizing |
| i18n | `next-intl` for UI strings; per-locale rows in the database for content |
| Styling | Tailwind CSS 4 |
| Search | PostgreSQL full-text search with `unaccent` |
| Package manager | pnpm, `nodeLinker: hoisted` (see *Windows*) |

## Repository layout

```
src/
  app/
    api/health/        liveness check (app + database)
    [locale]/          public site (planned): home, category, article, author, search
    admin/             custom admin (planned), protected by Cloudflare Access
  db/
    client.ts          getDb(): per-request Drizzle client (Hyperdrive or DATABASE_URL)
    schema.ts          Drizzle schema: articles, translations, categories, authors, tags, media
    schema.test.ts     database constraint tests (local Docker Postgres)
  lib/
    slug.ts            slugify() / isValidSlug(): Vietnamese → ASCII slugs
                       queries, cache tags, SEO helpers, sanitization (planned)
  messages/            next-intl UI strings: vi.json, en.json (planned)
drizzle/               generated SQL migrations (committed)
scripts/seed.ts        local sample data (`pnpm db:seed`)
docs/features/<name>/design.md   feature design docs (see the feature-spec skill)
wrangler.jsonc         Cloudflare bindings
open-next.config.ts    OpenNext cache configuration
docker-compose.yml     local Postgres
```

## Commands

| Command | Purpose |
|---|---|
| `pnpm db:up` | Start local Postgres (Docker, `localhost:54329`) |
| `pnpm dev` | Next.js dev server (Node runtime), reads `.env.local` |
| `pnpm preview` | Build and run in the real Workers runtime locally, reads `.dev.vars` |
| `pnpm build` | Next.js production build |
| `pnpm check:size` | Workers build + `wrangler deploy --dry-run`; prints the gzipped bundle size |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm db:generate` | Generate a SQL migration from `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to `DATABASE_URL` |
| `pnpm db:seed` | Replace local content with sample data (refuses non-local databases) |
| `pnpm db:studio` | Drizzle Studio (local DB browser) |
| `pnpm test` | Vitest: unit tests + database constraint tests (need `pnpm db:up` + `pnpm db:migrate`, otherwise skipped with a warning) |
| `pnpm cf-typegen` | Regenerate `cloudflare-env.d.ts` after changing `wrangler.jsonc` |
| `pnpm deploy` | Deploy to Cloudflare (humans only; agents don't run this) |

Playwright (end-to-end) is planned, not installed. If the database tests print
"skipped", say so; don't report them as passed.

Before reporting work as done: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, and for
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
- Use `getDb()` per request. Never keep a database client in module scope: Workers
  must not share I/O objects across requests.

### Caching (important on the Free plan)
- **Cache Components (`cacheComponents`, `'use cache'`) are disabled.** The OpenNext
  adapter doesn't support them yet; with them on, pages hang in the Workers runtime.
  Use the standard model: `export const revalidate`, `unstable_cache` / fetch tags, and
  `revalidateTag` / `revalidatePath` after an admin save. Re-check when
  opennextjs-cloudflare PR #1318 ships.
- The incremental cache is currently **read-only static assets** (no Cloudflare
  resources needed). The "Failed to set to read-only cache" log lines in preview are
  expected. Pages refreshing after an article is published requires a writable cache
  (KV or R2) and a tag cache (D1); that choice goes through a design doc.
- Every public query is tagged (`article:<id>`, `category:<id>`, `home`, per locale),
  and every admin write revalidates the tags it affects. An untagged query or a write
  without revalidation means published edits silently don't appear.

### Admin and security
- `/admin` is protected by Cloudflare Access at the edge, **and** every admin route and
  server action also verifies the Access JWT (`Cf-Access-Jwt-Assertion`) in code.
  The `*.workers.dev` URL bypasses Access unless disabled, so don't rely on the edge alone.
- Drafts and unpublished articles are never readable by public routes.
- Article HTML is sanitized on save, on the server. Never render unsanitized input.

### Runtime constraints (Workers)
- No native Node modules (`sharp`, `canvas`, native `bcrypt`). Check before adding a dependency.
- No filesystem writes at runtime. Uploads go to R2.
- Secrets: `wrangler secret put` in production; `.dev.vars` (preview) and `.env.local`
  (dev) locally. Both are gitignored; `.dev.vars.example` is the committed template.

### Languages (Vietnamese + English)
- Locales `vi` (default) and `en`. Every public URL is locale-prefixed: `/vi/...`, `/en/...`.
  `/` redirects by cookie, then `Accept-Language`, then default.
- Translatable content (title, excerpt, body, SEO fields, category names, slug) lives
  in per-locale rows, so each language has its own slug and URL.
- UI strings come from `src/messages/{vi,en}.json` via `next-intl`. No hard-coded
  reader-facing text in components; add every new key to both files.
- The language switcher links to the **same document** in the other locale (by id,
  not by guessing the slug). Pages emit `hreflang` alternates; sitemaps are per locale.
- Never strip diacritics from displayed text. Slugs are ASCII (diacritics transliterated).

### SEO
- Every public page sets `generateMetadata`: title, description, canonical, Open Graph
  image. Articles emit `Article` JSON-LD.
- Slugs are public URLs: changing one requires a redirect. Breaking published links is a bug.

### Windows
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
