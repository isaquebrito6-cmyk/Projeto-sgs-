import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Normaliza DATABASE_URL para Neon + Vercel serverless:
 * - remove channel_binding (quebra alguns drivers)
 * - força sslmode=require
 * - connection_limit=1 (1 conexão por instância serverless)
 * - pool_timeout / connect_timeout mais baixos (falha rápido em vez de travar)
 */
export function normalizeDatabaseUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  let u = url.trim();

  u = u.replace(/&channel_binding=require/gi, "");
  u = u.replace(/\?channel_binding=require&/gi, "?");
  u = u.replace(/\?channel_binding=require$/gi, "");

  if (!u.startsWith("postgresql") && !u.startsWith("postgres")) return u;

  const hasQuery = u.includes("?");
  const params: string[] = [];

  if (!/[?&]sslmode=/i.test(u)) params.push("sslmode=require");
  // Serverless: 1 conexão por lambda evita esgotar o pool do Neon
  if (!/[?&]connection_limit=/i.test(u)) params.push("connection_limit=1");
  if (!/[?&]pool_timeout=/i.test(u)) params.push("pool_timeout=10");
  if (!/[?&]connect_timeout=/i.test(u)) params.push("connect_timeout=10");

  if (params.length) {
    u += (hasQuery ? "&" : "?") + params.join("&");
  }

  return u;
}

const dbUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);

function createClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    ...(dbUrl ? { datasources: { db: { url: dbUrl } } } : {}),
  });
}

// Reutiliza o client entre invocações quentes no mesmo isolado (Vercel)
export const prisma = globalForPrisma.prisma ?? createClient();
globalForPrisma.prisma = prisma;

/** Testa se o banco responde (usar só em páginas de diagnóstico) */
export async function testDatabase(): Promise<{ ok: boolean; message: string }> {
  if (!process.env.DATABASE_URL) {
    return { ok: false, message: "DATABASE_URL não definida nas variáveis da Vercel" };
  }
  if (!process.env.DATABASE_URL.includes("postgresql")) {
    return { ok: false, message: "DATABASE_URL precisa ser Postgres (postgresql://...)" };
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true, message: "Conectado" };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[testDatabase]", msg);
    return { ok: false, message: msg.slice(0, 180) };
  }
}
