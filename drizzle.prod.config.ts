// Migrations against production (Neon, direct endpoint). Reads .prod.vars (gitignored).
// Design: docs/features/deployment/design.md (D7, D9)
import { defineConfig } from "drizzle-kit";
import { prodDatabaseUrl } from "./scripts/lib/prod-db.ts";

const url = prodDatabaseUrl();
console.log(`Migrating production database at ${new URL(url).hostname}`);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
});
