import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { serverEnv } from "@/env";
import * as schema from "./schema";

const connectionString = serverEnv.DATABASE_URL;

// Serverless functions are recycled constantly, and a fresh Pool per module
// evaluation exhausts Postgres connection slots. Cache it on globalThis so
// warm invocations reuse the same one.
const globalForDb = globalThis as unknown as { __pool?: Pool };

const pool =
  globalForDb.__pool ??
  new Pool({
    connectionString,
    // Neon/Supabase poolers cap connections per client; keep each instance small.
    max: serverEnv.DATABASE_POOL_MAX,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    // Managed Postgres (Neon, Supabase, Vercel) terminates TLS with a cert the
    // Node bundle does not know; the connection is still encrypted.
    ssl: connectionString.includes("sslmode=disable")
      ? false
      : { rejectUnauthorized: false },
  });

globalForDb.__pool = pool;

export const db = drizzle(pool, { schema });
export type DB = typeof db;
