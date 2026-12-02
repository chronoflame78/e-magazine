// Creates the Hyperdrive config for production without exposing the connection string
// on a shell command line or in output. Query caching is disabled (deployment D5).
//   node scripts/create-hyperdrive.ts
import { spawnSync } from "node:child_process";
import { prodDatabaseUrl, redact } from "./lib/prod-db.ts";

const url = prodDatabaseUrl();
// Run wrangler's JS entry with Node directly: no shell, and works on Windows (where
// spawning .cmd files without a shell is refused).
const result = spawnSync(
  process.execPath,
  ["node_modules/wrangler/bin/wrangler.js", "hyperdrive", "create", "e-magazine-db", "--caching-disabled", `--connection-string=${url}`],
  { encoding: "utf8", shell: false },
);
if (result.error) console.error("Could not start wrangler:", result.error.message);
process.stdout.write(redact(result.stdout ?? "", url));
process.stderr.write(redact(result.stderr ?? "", url));
process.exit(result.status ?? 1);
