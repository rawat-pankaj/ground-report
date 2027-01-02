import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

// Prisma 7 talks to Postgres through the `pg` driver (no Rust engine).
// The app uses the pooled Supabase address (Supavisor, transaction mode).
//
// The address is taken apart here instead of handing it to `pg` as is:
// - `pgbouncer=true` (and other Prisma-5-only options such as
//   `connection_limit`) mean nothing to `pg`, so they are dropped.
// - `pg` reads `sslmode=require` as "verify the certificate", which
//   Supabase's pooler certificate fails without Supabase's own CA. Prisma 5
//   encrypted without verifying; keep exactly that, and always encrypt,
//   even when the address has no sslmode at all (pg's default is no TLS).
function poolConfig() {
  const raw = process.env.POSTGRES_PRISMA_URL;
  if (!raw) throw new Error("POSTGRES_PRISMA_URL is not set");
  const url = new URL(raw);
  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)) || "postgres",
    ssl: { rejectUnauthorized: false },
    // Small pool per server instance; Supavisor does the real pooling.
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
  };
}

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter: new PrismaPg(poolConfig()) });

globalForPrisma.prisma = prisma;
