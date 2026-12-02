// Sets the admin password. Design: docs/features/admin/design.md (D2)
//
//   1. Put the password in .admin-password (gitignored, one line).
//   2. pnpm admin:set-password --local     → writes the hash into .dev.vars (local login)
//      pnpm admin:set-password             → uploads it as the Worker secret ADMIN_PASSWORD_HASH
//      add --rotate-session                → also replaces SESSION_SECRET (logs everyone out)
//   3. Delete .admin-password.
//
// SESSION_SECRET is created automatically when it doesn't exist yet. Nothing secret is printed.
// Same hash format as src/lib/auth/password.ts (checked by src/lib/auth/auth.test.ts).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { hashPasswordNode } from "./lib/password-hash.ts";

function wrangler(args: string[], input?: string) {
  // wrangler's JS entry via Node: no shell (works on Windows, nothing secret on a command line).
  return spawnSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...args], { encoding: "utf8", input, shell: false });
}

/** Sets or replaces KEY=value in .dev.vars, keeping everything else. */
function setDevVar(key: string, value: string) {
  const lines = existsSync(".dev.vars") ? readFileSync(".dev.vars", "utf8").split(/\r?\n/) : [];
  const kept = lines.filter((l) => !l.startsWith(`${key}=`) && l !== "");
  writeFileSync(".dev.vars", [...kept, `${key}=${value}`, ""].join("\n"));
}

function main() {
  const args = process.argv.slice(2);
  const local = args.includes("--local");
  const rotate = args.includes("--rotate-session");

  if (!existsSync(".admin-password")) throw new Error("Create .admin-password containing the password first (it is gitignored).");
  const password = readFileSync(".admin-password", "utf8").replace(/\r?\n$/, "");
  if (!password) throw new Error(".admin-password is empty.");
  if (password.length < 12) console.warn(`Note: the password is only ${password.length} characters long.`);

  const hash = hashPasswordNode(password);
  const newSessionSecret = randomBytes(32).toString("base64url");

  if (local) {
    setDevVar("ADMIN_PASSWORD_HASH", hash);
    const devVars = existsSync(".dev.vars") ? readFileSync(".dev.vars", "utf8") : "";
    if (rotate || !/^SESSION_SECRET=.{32,}/m.test(devVars)) setDevVar("SESSION_SECRET", newSessionSecret);
    if (!/^ADMIN_USERNAME=/m.test(devVars)) setDevVar("ADMIN_USERNAME", "admin");
    console.log("Local admin password set in .dev.vars. Restart pnpm dev / pnpm preview. Now delete .admin-password.");
    return;
  }

  const put = (name: string, value: string) => {
    const result = wrangler(["secret", "put", name], value);
    if (result.error || result.status !== 0) {
      throw new Error(`wrangler secret put ${name} failed: ${(result.stderr || result.error?.message || "").split(value).join("****")}`);
    }
    console.log(`Set Worker secret ${name}.`);
  };
  put("ADMIN_PASSWORD_HASH", hash);
  const existing = wrangler(["secret", "list", "--format", "json"]);
  const hasSessionSecret = existing.status === 0 && existing.stdout.includes('"SESSION_SECRET"');
  if (rotate || !hasSessionSecret) put("SESSION_SECRET", newSessionSecret);
  console.log("Done. Secrets apply to the deployed Worker immediately. Now delete .admin-password.");
}

main();
