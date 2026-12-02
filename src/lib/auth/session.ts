// Signed session cookie: base64url(JSON payload) + "." + base64url(HMAC-SHA-256).
// Stateless; rotating SESSION_SECRET logs out every session.
// Design: docs/features/admin/design.md (D3)
import { fromBase64Url, toBase64Url } from "./encoding";

export const SESSION_COOKIE = "__Host-admin_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export type Session = { username: string; issuedAt: number; expiresAt: number };

async function hmacKey(secret: string, usage: "sign" | "verify") {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage]);
}

function usableSecret(secret: string | undefined): secret is string {
  return typeof secret === "string" && secret.length >= 32;
}

export async function createSessionToken(username: string, secret: string | undefined, now = Date.now()): Promise<string> {
  if (!usableSecret(secret)) throw new Error("SESSION_SECRET is missing or too short");
  const payload: Session = { username, issuedAt: now, expiresAt: now + SESSION_MAX_AGE_SECONDS * 1000 };
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret, "sign"), new TextEncoder().encode(body));
  return body + "." + toBase64Url(new Uint8Array(signature));
}

/** The session if the token is authentic, unexpired and for `expectedUsername`; otherwise null. */
export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
  expectedUsername: string | undefined,
  now = Date.now(),
): Promise<Session | null> {
  if (!token || !usableSecret(secret) || !expectedUsername) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, signatureText] = parts;
  const signature = fromBase64Url(signatureText);
  if (!body || !signature) return null;
  // crypto.subtle.verify compares in constant time.
  const valid = await crypto.subtle.verify(
    "HMAC",
    await hmacKey(secret, "verify"),
    signature as BufferSource,
    new TextEncoder().encode(body),
  );
  if (!valid) return null;
  const bytes = fromBase64Url(body);
  if (!bytes) return null;
  try {
    const session = JSON.parse(new TextDecoder().decode(bytes)) as Session;
    if (session.username !== expectedUsername) return null; // username changed → old sessions invalid
    if (typeof session.expiresAt !== "number" || session.expiresAt <= now) return null;
    return session;
  } catch {
    return null;
  }
}
