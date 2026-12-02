// Admin access checks. Every admin page AND every Server Action must call one of these:
// Server Actions can be POSTed directly without rendering the page or layout.
// Design: docs/features/admin/design.md (D4)
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { appEnv } from "@/lib/env";
import { SESSION_COOKIE, verifySessionToken, type Session } from "./session";

export async function currentSession(): Promise<Session | null> {
  const env = appEnv();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySessionToken(token, env.SESSION_SECRET, env.ADMIN_USERNAME);
}

/** For admin pages: sends anyone without a valid session to the login page. */
export async function requireAdminPage(): Promise<Session> {
  const session = await currentSession();
  if (!session) redirect("/admin/login");
  return session;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Not signed in");
  }
}

/** For Server Actions: throws before anything is read or written. */
export async function requireAdminAction(): Promise<Session> {
  const session = await currentSession();
  if (!session) throw new UnauthorizedError();
  return session;
}

/**
 * For route handlers that write (the media upload route): the session, or null to answer
 * 401. Unlike Server Actions, route handlers get no built-in Origin check, so a
 * cross-site request is refused here too (the cookie is also SameSite=Strict).
 */
export async function adminSessionForRoute(request: Request): Promise<Session | null> {
  if (request.headers.get("origin") !== new URL(request.url).origin) return null;
  return currentSession();
}
