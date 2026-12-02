// Helpers for database tests against the local Docker Postgres. Each test runs in a
// transaction that is rolled back, so the database (and seed data) is left untouched.
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, expect } from "vitest";
import * as schema from "./schema";

if (!process.env.DATABASE_URL && existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");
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

export const dbUp = await databaseIsUp();
if (!dbUp) console.warn("Database tests skipped: local database not reachable or not migrated (pnpm db:up && pnpm db:migrate)");

const client = dbUp ? postgres(url!, { max: 1, onnotice: () => {} }) : null;
export const testDb = client ? drizzle(client, { schema }) : null;
afterAll(async () => client?.end());

export type Tx = Parameters<Parameters<NonNullable<typeof testDb>["transaction"]>[0]>[0];
const ROLLBACK = Symbol("rollback");

/** Runs `fn` in a transaction that is always rolled back. */
export async function inRollback(fn: (tx: Tx) => Promise<void>) {
  try {
    await testDb!.transaction(async (tx) => {
      await fn(tx);
      throw ROLLBACK;
    });
  } catch (error) {
    if (error !== ROLLBACK) throw error;
  }
}

/** Asserts a query fails with the given Postgres error code (and constraint name). */
export async function expectPgError(query: Promise<unknown>, code: string, constraint?: string) {
  const error = await query.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error, "expected the query to fail").not.toBeNull();
  const pg = ((error as { cause?: unknown }).cause ?? error) as { code?: string; constraint_name?: string };
  expect(pg.code).toBe(code);
  if (constraint) expect(pg.constraint_name).toBe(constraint);
}
