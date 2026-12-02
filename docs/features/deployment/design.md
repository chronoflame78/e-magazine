# Deployment (first deploy, straight to production)

Put the reading pages on Cloudflare for real, on the Workers **Free** plan, with the
production database and a writable page cache, and **measure** what the local
setup can't: CPU per request, database latency through Hyperdrive, and cache
behaviour.

Status: **proposed, awaiting approval.** (Revised: no staging environment. This is a
non-commercial project and a second environment isn't worth the upkeep.)

Not in this feature: the admin, media upload to R2, a custom domain, CI/CD.

---

## Decisions & open questions

### Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | **One environment: production.** Worker `e-magazine` on its `*.workers.dev` URL. No staging Worker, no Wrangler environments. | Your call: no second environment to manage. |
| D2 | **Production starts with the sample data, with search indexing switched off.** A single variable `SITE_INDEXING` (`off` / `on`, default `off`): when off, `robots.txt` disallows everything and every response carries `X-Robots-Tag: noindex`. Turn it on when real content replaces the sample data (after the admin exists). | Measuring needs content, and the admin doesn't exist yet. Sample articles must not end up in search results under the magazine's name. One variable, no extra environment. See Q1. |
| D3 | **`wrangler.jsonc` describes production**; local development uses the same file. `wrangler dev` / `pnpm preview` simulate R2, D1 and Durable Objects locally (never touching the real ones), and `.dev.vars` overrides `vars` locally. | One config, so local and production can't drift. |
| D4 | **Database: Neon Postgres, region `aws-ap-southeast-1` (Singapore)**, Free plan, project `e-magazine`, default branch. | Closest Neon region to Vietnam. See Q2. |
| D5 | **Hyperdrive** config `e-magazine-db` in front of Neon, with **query caching disabled**. Locally, the same binding points at Docker Postgres (`localConnectionString`). | Hyperdrive caches `SELECT` results (up to 60 s) by default. When a page is regenerated after an edit, a cached result would bake stale data into a page cached for a day. Our page cache does the caching. Locally, `getDb()` then takes the same Hyperdrive path as production. |
| D6 | **Page cache = OpenNext's "small site with revalidation" setup**: R2 bucket `e-magazine-cache` (pages), D1 database `e-magazine-tags` (tag cache for `revalidateTag` / `revalidatePath`; the deploy step creates its table), Durable Object queue `DOQueueHandler` (SQLite-backed; the one-day background refresh). Replaces the read-only static-assets cache. | The adapter's recommended setup; all on the Free plan (limits below). No KV: the adapter's docs advise against it (eventually consistent) and its free tier allows 1,000 writes a day. |
| D7 | **The Neon connection string never enters the repo or this conversation.** You put it in `.prod.vars` (gitignored); scripts read it from there. It's used only to create the Hyperdrive config and run migrations/seed. The Worker only sees the Hyperdrive binding. | It's the production database password. |
| D8 | **Seeding production is explicit**: `pnpm db:seed:prod --yes` reads `.prod.vars`, prints the target host, refuses without `--yes`, and **refuses when `SITE_INDEXING` is `on`** in `wrangler.jsonc`. The local seed keeps refusing non-local databases. | The seed wipes all content. Once the site is live with real content, it must be impossible to run by accident. |
| D9 | **Deploys run from your machine** (`pnpm deploy`), each with your approval. Migrations run before the deploy (`pnpm db:migrate:prod`). | Keeps this feature small; CI later if wanted. |
| D10 | **No Workers Logs** for now. CPU is measured with the dashboard's Worker metrics and `wrangler tail`. | Workers Logs pricing changed on 1 Dec 2026 and its free allowance isn't clear from the docs; metrics and tail are free. |

### Free-plan limits this relies on
Checked against Cloudflare's docs on 2026-12-02 (re-check before relying on them):

| Service | Free limit | Our expected use |
|---|---|---|
| Workers | 100,000 requests/day, **10 ms CPU/request**, 1 s startup, 64 MiB uncompressed | ~7 MiB Worker; CPU is the unknown we measure |
| Hyperdrive | 100,000 queries/day, ~20 origin connections | only on cache misses |
| R2 | 10 GB, 1M writes + 10M reads per month | one object per cached page |
| D1 | 100,000 rows written/day, 5M read/day | one row per revalidated tag |
| Durable Objects (SQLite) | 100,000 requests/day | one per expired page |
| Neon Free | not re-checked here: confirm when you sign up | small |

The docs don't say whether enabling R2 needs a payment method on file. If the
dashboard asks for one, stop and decide (Q3).

### Open questions

**Q1. Start production with the sample data and indexing off (D2)?** The alternative
is an empty production site until the admin exists, which can't tell us anything
about CPU. Recommendation: sample data, indexing off.

**Q2. Neon in Singapore (D4)?** Every cache miss travels to the database. Singapore is
the nearest Neon region to Vietnam. If most readers will be outside Asia, say so.

**Q3. If R2 requires a payment method:** add one (R2 stays free within its limits;
set a $1 billing alert), or fall back to the KV cache (no card, 1,000 writes/day, not
recommended by the adapter)? Recommendation: add the card.

**Q4. Custom domain:** do you have one? Not needed now; the site works on
`*.workers.dev`. Cloudflare's cache purge needs a domain, which matters later.

## What you need to do (and what I do)

1. **You:** create a Neon account and project (`e-magazine`, region Singapore), and
   paste its connection string into `.prod.vars` as `PROD_DATABASE_URL=...` (I'll
   create the file with a placeholder). Don't paste it into the chat.
2. **I run, after you approve the exact commands:** `wrangler r2 bucket create`,
   `wrangler d1 create`, `wrangler hyperdrive create --caching-disabled` (reading the
   string from `.prod.vars`), then `pnpm db:migrate:prod`, `pnpm db:seed:prod --yes`,
   `pnpm deploy`.
3. **Together:** run the measurements below and read the numbers.

## Files

| File | Status | Change |
|---|---|---|
| `wrangler.jsonc` | changed | Hyperdrive (`id` + `localConnectionString`), R2 cache bucket, D1 tag database, DO queue binding + `new_sqlite_classes` migration, `vars`: `SITE_URL` (workers.dev URL), `MEDIA_BASE_URL=/dev-media`, `SITE_INDEXING=off` |
| `open-next.config.ts` | changed | `r2IncrementalCache`, `d1NextTagCache`, `doQueue` (replaces the static-assets cache) |
| `src/lib/env.ts` | changed | `SITE_INDEXING` |
| `src/app/robots.ts` | changed | indexing off → `Disallow: /`, no sitemap line |
| `next.config.ts` or a shared header helper | changed | indexing off → `X-Robots-Tag: noindex` on every response (mechanism checked against Next.js 16 docs during implementation, since there is no proxy) |
| `drizzle.config.ts` | changed | `DRIZZLE_TARGET=prod` reads `.prod.vars` |
| `scripts/seed.ts` | changed | `--target prod --yes` path with the D8 guards |
| `scripts/measure.ts` | new | requests each page type cold and warm; prints status, time and cache header |
| `.dev.vars.example` | changed | `SITE_INDEXING`, `SITE_URL` for local |
| `.prod.vars.example` | new | `PROD_DATABASE_URL=` |
| `.gitignore` | changed | `.prod.vars` |
| `package.json` | changed | `db:migrate:prod`, `db:seed:prod`, `measure` (`deploy` already exists) |
| `playwright.config.ts` | changed | `E2E_BASE_URL` to run the read-only tests against production |
| `cloudflare-env.d.ts` | new, generated | `pnpm cf-typegen` |
| `AGENTS.md`, `README.md` | changed | deploy steps, `SITE_INDEXING`, "the connection string never goes in chat" rule; agents never run `pnpm deploy` or `db:*:prod` without your explicit approval |

## Data flow and caching after this change

```mermaid
flowchart LR
  R[Reader] --> W[Worker e-magazine]
  W -->|page cached?| R2[(R2 page cache)]
  W -->|tags still valid?| D1[(D1 tag cache)]
  W -->|miss / expired| H[Hyperdrive] --> N[(Neon, Singapore)]
  W -->|expired after 1 day| Q[DO queue] --> W
```

- First visit to a page: render (queries via Hyperdrive), store in R2.
- Later visits: served from R2 after a D1 tag check; no database.
- After one day: served stale once, refreshed in the background through the DO queue.
- `revalidateTag` / `revalidatePath` (from the admin, later) mark tags in D1.
- A deploy starts a fresh cache (cache keys include the build id). **Changing data
  outside the admin (e.g. re-seeding) needs a redeploy** for pages to show it.

## Measurements (the point of this feature)

Run `pnpm measure https://e-magazine.<account>.workers.dev` while
`wrangler tail` runs, then read the dashboard's CPU-time chart. For each page type
(home, article, category page 1 and 2, author, tag, 404, sitemap):

1. **Cold**: first request after deploy (render + database).
2. **Warm**: second request (from R2).

Record status, response time, cache header and CPU time (p50/p99 from the dashboard;
per request from tail where it reports it). Results go into *Results* below.

**Decision rule:** if any page type's cold render exceeds ~8 ms CPU (p99), or any
request fails with error 1102 (CPU limit exceeded), stop and bring the numbers back
before building the admin. That would change the admin design.

## Verification

- `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- `pnpm test:e2e` locally (now with the writable cache simulated), and the read-only
  tests against production with `E2E_BASE_URL`.
- Production checks: `robots.txt` disallows all; any page has `X-Robots-Tag: noindex`;
  `/api/health` reports the database up; canonical URLs use the workers.dev origin.

## Manual checks

- Browse the site on your phone over mobile data: does it feel fast? Do Vietnamese
  fonts load?
- Cloudflare dashboard: the Worker's metrics page shows requests and CPU time.

## Results

Deployed 2026-12-02 to `https://e-magazine.gaovanthet555.workers.dev` (Worker 7.1 MiB
uncompressed). CPU and wall time from `wrangler tail`; response times from
`pnpm measure` on the developer's machine.

| Situation | CPU per request | Wall time |
|---|---|---|
| Fresh instance (startup + request) | **100–211 ms** | 120–1,200 ms |
| Warm instance, page **rendered** (cache miss) | **33–60 ms** | 770–980 ms |
| Warm instance, page **from cache** (hit) | **4–8 ms** (p50 7 ms) | 160–270 ms |
| Warm instance, health check (1 query) | 6–8 ms | 16–22 ms |

- Every request finished (`outcome: ok`); no error 1102. Cloudflare did not cut off
  requests above 10 ms in this test.
- Cache hits stay under 10 ms. Renders and fresh instances don't.
- **Decision rule triggered** (cold render > ~8 ms): stopped before the admin. See the
  report in the conversation and the next design decision.

### Changes made during implementation

- **Postgres client `max: 5` instead of `max: 1`.** With one connection, concurrent
  queries (`Promise.all`) are pipelined, which hung every multi-query page through
  Hyperdrive in production (requests cancelled after up to 204 s). Local Postgres
  didn't reproduce it.
  **Recurred 2026-12-02**: with 4 top-level categories the home page ran 8 queries at once
  (one list + one count per section), more than `max`, and `/vi` and `/en` hung again.
  Fixed by fetching all home sections with a fixed number of queries
  (`newestPerTopCategory` + one card query); rule added to `AGENTS.md`.
- **Production scripts use Neon's direct endpoint** (`-pooler` removed in
  `scripts/lib/prod-db.ts`), as recommended for Hyperdrive and migrations.
- **`scripts/create-hyperdrive.ts`** creates the Hyperdrive config without putting the
  connection string on a shell command line or in output (Windows needs wrangler's JS
  entry run with Node; spawning `pnpm.cmd` without a shell is refused).
- **`worker.ts`** wraps the generated Worker for the `X-Robots-Tag` header, since
  `next.config` headers are fixed at build time.
- Cache writes happen in the background a few seconds after a miss; a request right
  after a miss is still a miss. R2's object count in `wrangler r2 bucket info` lags.

## Observed Technical Debt

1. **Startup CPU of 100–200 ms per fresh instance**, mostly loading the ~7 MiB Worker.
   Reducing bundle size (reading-pages debt 1, Turbopack duplication) is now relevant
   again, for startup rather than for a size limit.
2. **Uncached renders cost 33–60 ms CPU**, 3–6× the documented Free-plan limit.
3. **Cache hits take 160–270 ms wall time**: the R2 page cache lives in one region plus
   a D1 tag check. A regional cache (OpenNext `withRegionalCache`) could cut this.
4. The deploy prints harmless "DOQueueHandler is not exported" warnings from helper
   processes; the deployed Worker does export it.
