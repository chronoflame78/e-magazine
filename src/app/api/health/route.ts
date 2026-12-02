import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/db/client";

// Liveness check for the app and its database connection.
export async function GET() {
  await connection(); // always run at request time, never prerender

  try {
    const db = await getDb();
    const [row] = await db.execute<{ now: string }>(sql`select now() as now`);
    return Response.json({ ok: true, db: "up", time: row?.now });
  } catch (error) {
    console.error("health check failed", error);
    return Response.json({ ok: false, db: "down" }, { status: 503 });
  }
}
