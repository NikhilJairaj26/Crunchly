import "server-only";
import type { SQL } from "drizzle-orm";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { connect } from "./connect";
import * as schema from "./schema";

/** Read at connect time: on Cloudflare the secret only exists at runtime, not during the build. */
function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  return url;
}

type Conn = ReturnType<typeof connect>;
// Reuse one connection across hot reloads in development.
const globalForDb = globalThis as unknown as { crunchlyDb?: Conn };

const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
// Cloudflare Workers can't share a socket between requests, so there each request gets its own connection.
const perRequest = new WeakMap<object, Conn>();

/** Opens the connection on first use, so importing this module (e.g. during a build) is free. */
function conn(): Conn {
  if (onWorkers) {
    const { ctx } = getCloudflareContext();
    let c = perRequest.get(ctx);
    if (!c) {
      c = connect(databaseUrl(), { maxConnections: 1 });
      perRequest.set(ctx, c);
    }
    return c;
  }
  globalForDb.crunchlyDb ??= connect(databaseUrl());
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
