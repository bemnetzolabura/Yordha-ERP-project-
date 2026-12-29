import { Pool, type QueryResult, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as {
  yordahePool?: Pool;
};

function createPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  const databaseUrl = new URL(process.env.DATABASE_URL);
  const sslMode = databaseUrl.searchParams.get("sslmode")?.toLowerCase();
  databaseUrl.searchParams.delete("sslmode");

  const ssl =
    sslMode && sslMode !== "disable"
      ? { rejectUnauthorized: sslMode === "verify-ca" || sslMode === "verify-full" }
      : false;

  return new Pool({
    connectionString: databaseUrl.toString(),
    ssl,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

export const pool = globalForDb.yordahePool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.yordahePool = pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}
