import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __capitanDb?: DB };

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  // prepare:false keeps this compatible with Neon's pooled (PgBouncer) URL.
  const client = postgres(url, { prepare: false, max: 5 });
  return drizzle(client, { schema });
}

/** Lazily created so builds without a database don't crash on import. */
export function getDb(): DB {
  if (!globalForDb.__capitanDb) globalForDb.__capitanDb = create();
  return globalForDb.__capitanDb;
}

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export { schema };
