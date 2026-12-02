import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// In CI, DATABASE_URL comes from the environment instead.
// Local settings live in .dev.vars (not .env.local, which OpenNext would bundle into the Worker).
if (!process.env.DATABASE_URL && existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");

// Migrations are generated from src/db/schema.ts and committed in drizzle/.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
