// Node-side PBKDF2 hashing for scripts/admin-password.ts. Must produce the same format
// as src/lib/auth/password.ts (Web Crypto, used by the Worker); a test checks they agree.
import { pbkdf2Sync, randomBytes } from "node:crypto";

export const ITERATIONS = 100_000;

export function hashPasswordNode(password: string, iterations = ITERATIONS, salt: Buffer = randomBytes(16)): string {
  const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  return ["pbkdf2-sha256", String(iterations), salt.toString("base64url"), hash.toString("base64url")].join("$");
}
