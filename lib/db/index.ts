import "server-only";
import type { SQL } from "drizzle-orm";

import { connect } from "./connect";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");

type Conn = ReturnType<typeof connect>;
// Reuse one connection across hot reloads in development.
const globalForDb = globalThis as unknown as { crunchlyDb?: Conn };

/** Opens the connection on first use, so importing this module (e.g. during a build) is free. */
function conn(): Conn {
  globalForDb.crunchlyDb ??= connect(url!);
  return globalForDb.crunchlyDb;
}

export const db = new Proxy({} as Conn["db"], {
  get(_target, prop) {
    const real = conn().db as unknown as Record<PropertyKey, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});

export async function closeDb() {
  if (!globalForDb.crunchlyDb) return;
  await globalForDb.crunchlyDb.close();
  globalForDb.crunchlyDb = undefined;
}
export type DB = typeof db;
export { schema };

/** Runs raw SQL and returns its rows, whichever driver is in use. */
export async function rows<T extends Record<string, unknown>>(query: SQL): Promise<T[]> {
  const result = (await db.execute(query)) as unknown;
  if (Array.isArray(result)) return result as T[];
  return ((result as { rows?: T[] }).rows ?? []) as T[];
}
