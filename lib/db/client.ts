import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { memoryStore } from "@/lib/server/memory-store";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

/**
 * The database, or null when DATABASE_URL isn't set (the app then keeps data
 * in memory, for local development only).
 *
 * Supabase: use the Transaction pooler connection string (port 6543).
 * Prepared statements are off because that pooler doesn't support them.
 */
export function getDb(): Database | null {
  const url = process.env.DATABASE_URL;
  if (!url) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be set in production.");
    }
    return null;
  }
  return memoryStore("db", () =>
    // Idle connections are closed after 20 seconds. Kept longer, the network can drop
    // them unnoticed (a laptop going to sleep, say) and the next query fails.
    drizzle(postgres(url, { prepare: false, max: 5, idle_timeout: 20 }), { schema }),
  );
}

/** Postgres "unique violation" error code. */
export function isUniqueViolation(error: unknown): boolean {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

export { schema };
