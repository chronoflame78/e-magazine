// Production database URL, read from .prod.vars (gitignored). Never print the result.
// Design: docs/features/deployment/design.md (D7)
import { existsSync } from "node:fs";

/**
 * Neon's direct endpoint (no "-pooler"): Hyperdrive does its own pooling, and
 * migrations shouldn't go through PgBouncer.
 */
export function prodDatabaseUrl(): string {
  if (!process.env.PROD_DATABASE_URL && existsSync(".prod.vars")) process.loadEnvFile(".prod.vars");
  const raw = process.env.PROD_DATABASE_URL;
  if (!raw) throw new Error("PROD_DATABASE_URL is empty: fill in .prod.vars (see .prod.vars.example)");
  const url = new URL(raw);
  url.hostname = url.hostname.replace("-pooler.", ".");
  return url.toString();
}

/** Replaces the password in any text, for safe logging. */
export function redact(text: string, databaseUrl: string): string {
  const { password } = new URL(databaseUrl);
  return password ? text.split(decodeURIComponent(password)).join("****").split(password).join("****") : text;
}
