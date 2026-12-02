import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Local commands read DATABASE_URL from .env.local (see .dev.vars.example).
// In CI, DATABASE_URL comes from the environment instead.
if (!process.env.DATABASE_URL && existsSync(".env.local")) process.loadEnvFile(".env.local");

// Migrations are generated from src/db/schema.ts and committed in drizzle/.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
