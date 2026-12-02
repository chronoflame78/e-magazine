// Login attempt limits, stored in Postgres. Design: docs/features/admin/design.md (D5)
import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import { adminLoginAttempts } from "@/db/schema";
import type { Queryable } from "@/lib/queries/public";

export const WINDOW_MINUTES = 15;
export const MAX_FAILURES_PER_IP = 5;
export const MAX_FAILURES_TOTAL = 20;

const windowStart = () => sql`now() - make_interval(mins => ${WINDOW_MINUTES})`;

export async function isLoginAllowed(db: Queryable, ip: string): Promise<boolean> {
  const failed = and(eq(adminLoginAttempts.succeeded, false), gte(adminLoginAttempts.attemptedAt, windowStart()));
  const [[perIp], [total]] = await Promise.all([
    db.select({ n: count() }).from(adminLoginAttempts).where(and(failed, eq(adminLoginAttempts.ip, ip))),
    db.select({ n: count() }).from(adminLoginAttempts).where(failed),
  ]);
  return perIp.n < MAX_FAILURES_PER_IP && total.n < MAX_FAILURES_TOTAL;
}

/** Records an attempt and drops rows older than a day, so the table stays tiny. */
export async function recordLoginAttempt(db: Queryable, ip: string, succeeded: boolean): Promise<void> {
  await db.insert(adminLoginAttempts).values({ ip, succeeded });
  await db.delete(adminLoginAttempts).where(lt(adminLoginAttempts.attemptedAt, sql`now() - interval '1 day'`));
}
