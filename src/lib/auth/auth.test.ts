import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { createSessionToken, SESSION_MAX_AGE_SECONDS, verifySessionToken } from "./session";

const SECRET = "x".repeat(32);
const OTHER_SECRET = "y".repeat(32);

describe("password", () => {
  it("accepts the right password and rejects others", async () => {
    const stored = await hashPassword("correct horse", 1_000);
    expect(stored).toMatch(/^pbkdf2-sha256\$1000\$[\w-]+\$[\w-]+$/);
    expect(await verifyPassword("correct horse", stored)).toBe(true);
    expect(await verifyPassword("correct hors", stored)).toBe(false);
    expect(await verifyPassword("", stored)).toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword("same", 1_000)).not.toBe(await hashPassword("same", 1_000));
  });

  it.each([undefined, "", "plaintext", "sha256$abc$def", "pbkdf2-sha256$0$AAAAAAAAAAA$AAAA", "pbkdf2-sha256$1000$!!$!!"])(
    "fails closed for a missing or malformed stored hash %j",
    async (stored) => {
      expect(await verifyPassword("anything", stored)).toBe(false);
    },
  );
});

describe("session", () => {
  const now = Date.UTC(2026, 11, 2);

  it("round-trips a valid session", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    expect(await verifySessionToken(token, SECRET, "admin", now + 1000)).toMatchObject({ username: "admin" });
  });

  it("rejects a token signed with another secret (e.g. after rotating SESSION_SECRET)", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    expect(await verifySessionToken(token, OTHER_SECRET, "admin", now)).toBeNull();
  });

  it("rejects a tampered payload", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    const [, signature] = token.split(".");
    const forged = btoa(JSON.stringify({ username: "admin", issuedAt: now, expiresAt: now + 10 ** 12 })).replace(/=+$/, "");
    expect(await verifySessionToken(`${forged}.${signature}`, SECRET, "admin", now)).toBeNull();
  });

  it("rejects an expired session", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    expect(await verifySessionToken(token, SECRET, "admin", now + SESSION_MAX_AGE_SECONDS * 1000 + 1)).toBeNull();
  });

  it("rejects a session for a different username (username changed)", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    expect(await verifySessionToken(token, SECRET, "editor", now)).toBeNull();
  });

  it.each([undefined, "", "abc", "a.b.c", "....", "%%%.%%%"])("rejects garbage %j", async (token) => {
    expect(await verifySessionToken(token, SECRET, "admin", now)).toBeNull();
  });

  it("fails closed without a usable secret or username", async () => {
    const token = await createSessionToken("admin", SECRET, now);
    expect(await verifySessionToken(token, undefined, "admin", now)).toBeNull();
    expect(await verifySessionToken(token, "short", "admin", now)).toBeNull();
    expect(await verifySessionToken(token, SECRET, undefined, now)).toBeNull();
    await expect(createSessionToken("admin", "short", now)).rejects.toThrow();
  });
});

describe("password script compatibility", () => {
  it("hashes made by scripts/admin-password.ts verify in the Worker code", async () => {
    const { hashPasswordNode } = await import("../../../scripts/lib/password-hash");
    const stored = hashPasswordNode("Đà Lạt 2026 ✓", 1_000);
    expect(await verifyPassword("Đà Lạt 2026 ✓", stored)).toBe(true);
    expect(await verifyPassword("Da Lat 2026", stored)).toBe(false);
  });
});
