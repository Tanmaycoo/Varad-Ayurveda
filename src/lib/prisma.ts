import { PrismaClient } from "@prisma/client";

function buildDatabaseUrl(): string | undefined {
  const raw = (process.env.DATABASE_URL || "").trim().replace(/^['"]|['"]$/g, "");
  if (!raw) return undefined;
  if (!raw.startsWith("postgres://") && !raw.startsWith("postgresql://")) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    if (!parsed.searchParams.has("connection_limit")) {
      parsed.searchParams.set("connection_limit", "1");
    }
    if (
      parsed.port === "6543" &&
      !parsed.searchParams.has("pgbouncer")
    ) {
      parsed.searchParams.set("pgbouncer", "true");
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const resolvedUrl = buildDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
