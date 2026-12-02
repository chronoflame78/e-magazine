// Admin password hashing: PBKDF2-SHA-256 via Web Crypto.
// Format: pbkdf2-sha256$<iterations>$<salt base64url>$<hash base64url>
// Design: docs/features/admin/design.md (D2)
import { fromBase64Url, timingSafeEqual, toBase64Url } from "./encoding";

export const PBKDF2_ITERATIONS = 100_000;
const HASH_BYTES = 32;

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    HASH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, iterations);
  return ["pbkdf2-sha256", String(iterations), toBase64Url(salt), toBase64Url(hash)].join("$");
}

/** False for a wrong password *and* for a malformed or missing stored hash (fail closed). */
export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  if (!stored) return false;
  const [scheme, iterText, saltText, hashText] = stored.split("$");
  const iterations = Number(iterText);
  const salt = fromBase64Url(saltText ?? "");
  const expected = fromBase64Url(hashText ?? "");
  if (scheme !== "pbkdf2-sha256" || !Number.isInteger(iterations) || iterations < 1 || iterations > 10_000_000) return false;
  if (!salt || salt.length < 8 || !expected || expected.length !== HASH_BYTES) return false;
  return timingSafeEqual(await derive(password, salt, iterations), expected);
}
