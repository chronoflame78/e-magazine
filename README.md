# e-magazine

A bilingual (Vietnamese / English) online magazine for long-form features on culture,
travel, food, history and the arts. Editors write and publish in a small admin panel;
readers get fast, image-rich article pages, category browsing, search, sharing and a
language switcher.

Built to run on the **Cloudflare Workers Free plan**.

> **Status:** the public reading pages work locally on the Workers runtime, in both
> languages. The admin and the first deployment are next.

## Features (planned)

**Readers**
- Vietnamese and English, with a language switcher (`/vi/...`, `/en/...`)
- Home page with a lead story, per-category sections, trending and latest articles
- Category and subcategory pages, paginated
- Long-form articles: hero image, captions, photo credits, pull quotes, galleries, embedded video
- Author pages and tags
- Full-text search that handles Vietnamese diacritics
- Related articles, social sharing, RSS feed, sitemap
- "Photo of the day" and events ("What's on")

**Editors** (custom admin at `/admin`)
- Write and edit articles in both languages, with a rich-text editor (Tiptap)
- Drafts and publishing
- Image upload to Cloudflare R2
- Categories, authors, navigation

**Not planned for now:** print-issue archive, comments, newsletter, paywall, ads.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, TypeScript) | Server rendering + caching suits a content site; strong SEO |
| Hosting | **Cloudflare Workers** via **OpenNext** | Free plan, global edge |
| Database | **PostgreSQL** (Neon in production, Docker locally) | Relational fit for articles, categories, authors, translations |
| DB access | **Drizzle ORM** + postgres.js, through **Cloudflare Hyperdrive** | Small enough for the 3 MiB Worker limit; Hyperdrive pools connections |
| Admin login | **Cloudflare Access** | Free for small teams; keeps auth code out of the bundle |
| Editor | **Tiptap** (in the browser) | Browser code doesn't count toward the Worker size limit |
| Media | **Cloudflare R2** + **Cloudflare Images** | No egress fees; resizing without `sharp` |
| i18n | Plain dictionaries + per-locale content rows | A few dozen UI strings don't need a library |
| Styling | Tailwind CSS 4 | |
| Search | Postgres full-text + `unaccent` | No extra service |

### Why not a full CMS (Payload, etc.)?
The Workers Free plan allows a 3 MiB (gzipped) server bundle and 10 ms of CPU per
request. A full CMS ships its whole admin, API layers and editor in the server
bundle, and usually exceeds 3 MiB on its own. A small custom admin keeps the bundle
at about 1 MiB today. The cost: drafts, revisions, previews and roles are built by
hand, as needed.

## Getting started

Prerequisites: Node.js 24, pnpm (`corepack enable pnpm`), Docker Desktop.

```bash
pnpm install
cp .dev.vars.example .dev.vars     # all local settings (don't create .env files; see AGENTS.md)
pnpm db:up                         # Postgres on localhost:54329
pnpm db:migrate                    # create the tables
pnpm db:seed                       # optional: sample articles in both languages
pnpm exec playwright install chromium   # once, for pnpm test:e2e
pnpm dev                           # http://localhost:3000 → /vi or /en
```

Run in the real Workers runtime (catches edge-only problems):

```bash
pnpm preview                       # http://localhost:8787
```

On **Windows**, OpenNext warns that it is not fully supported. It works with the
`nodeLinker: hoisted` setting in `pnpm-workspace.yaml`; if a build fails strangely,
try WSL.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm preview` | Local Workers-runtime preview |
| `pnpm build` | Next.js production build |
| `pnpm check:size` | Print the Worker's gzipped size (must stay under 3 MiB) |
| `pnpm test` | Unit and database tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests in Chromium (Playwright; run `pnpm db:seed` first) |
| `pnpm typecheck` / `pnpm lint` | Static checks |
| `pnpm db:up` | Start local Postgres |
| `pnpm db:generate` / `pnpm db:migrate` / `pnpm db:studio` | Migrations and DB browser |
| `pnpm db:seed` | Load local sample data |
| `pnpm deploy` | Deploy to Cloudflare |

## Deployment (not set up yet)

Cloudflare resources to create when we first deploy:

- **Neon** Postgres database, and a **Hyperdrive** config pointing at it (binding `HYPERDRIVE`)
- **R2** bucket for media
- A writable page cache (KV or R2) and a tag cache (D1), so published edits appear without a redeploy
- **Cloudflare Access** application protecting `/admin`; disable the `workers.dev` URL
- Migrations run from CI (`pnpm db:migrate`) before deploy, never on request

Check the Free-plan limits for Hyperdrive, R2 and KV when creating them.

## Project docs

- `AGENTS.md`: rules for AI coding agents (also loaded via `CLAUDE.md`)
- `docs/features/<name>/design.md`: feature design documents
- `.claude/skills/feature-spec/`: the design-first workflow for significant changes
