import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "@/lib/config";
import { PrismaClient } from "@/lib/generated/prisma/client";

function createAdapter() {
  const databaseUrl = new URL(config.DATABASE_URL);
  const sslMode = databaseUrl.searchParams.get("sslmode")?.toLowerCase();
  databaseUrl.searchParams.delete("sslmode");

  const ssl =
    sslMode && sslMode !== "disable"
      ? { rejectUnauthorized: sslMode === "verify-ca" || sslMode === "verify-full" }
      : undefined;

  return new PrismaPg({
    connectionString: databaseUrl.toString(),
    ssl,
  });
}

const globalForPrisma = globalThis as unknown as {
  yordahePrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.yordahePrisma ??
  new PrismaClient({
    adapter: createAdapter(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.yordahePrisma = prisma;
}
