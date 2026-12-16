import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { drizzle as drizzleLite } from "drizzle-orm/pglite";
import { mkdirSync } from "node:fs";
import postgres from "postgres";

import * as schema from "./schema";

/**
 * Opens the database named by DATABASE_URL.
 *
 * - postgres://… or postgresql://…  → a real Postgres server (Neon in production)
 * - pglite:./.data/crunchly          → embedded Postgres in a local folder, for development
 *                                      without installing anything
 */
export function connect(url: string, opts: { maxConnections?: number } = {}) {
  if (url.startsWith("pglite:")) {
    const dir = url.slice("pglite:".length).replace(/^\/\//, "") || "./.data/crunchly";
    mkdirSync(dir, { recursive: true });
    const lite = drizzleLite({ connection: { dataDir: dir }, schema, casing: "snake_case" });
    // Both drivers expose the same query builder; the type differs only in driver internals.
    return { db: lite as unknown as ReturnType<typeof pg>, close: () => lite.$client.close(), kind: "pglite" as const };
  }
  const client = postgres(withoutChannelBinding(url), {
    max: opts.maxConnections ?? (process.env.NODE_ENV === "production" ? 5 : 10),
    // Required for Neon's pooled (pgbouncer) connections.
    prepare: false,
    onnotice: () => {},
  });
  return { db: pg(client), close: () => client.end(), kind: "postgres" as const };
}

/**
 * Neon's copied connection strings end in channel_binding=require. Channel binding needs the
 * server certificate, which Cloudflare Workers sockets don't expose, so every query would fail
 * there. Dropping it keeps TLS (sslmode=require) and lets the driver bind when it can.
 */
function withoutChannelBinding(url: string) {
  try {
    const u = new URL(url);
    u.searchParams.delete("channel_binding");
    return u.toString();
  } catch {
    return url;
  }
}

function pg(client: ReturnType<typeof postgres>) {
  return drizzlePg(client, { schema, casing: "snake_case" });
}
