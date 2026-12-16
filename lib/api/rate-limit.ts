import "server-only";
import { sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { apiRateLimit } from "@/lib/db/schema";
import { tooMany } from "./errors";

export type Limit = { name: string; max: number; windowSeconds: number };

export const limits = {
  write: { name: "write", max: 60, windowSeconds: 60 },
  comment: { name: "comment", max: 10, windowSeconds: 60 },
  message: { name: "message", max: 30, windowSeconds: 60 },
  reaction: { name: "reaction", max: 120, windowSeconds: 60 },
  upload: { name: "upload", max: 30, windowSeconds: 60 * 10 },
  report: { name: "report", max: 10, windowSeconds: 60 * 60 },
  search: { name: "search", max: 60, windowSeconds: 60 },
  fridge: { name: "fridge", max: 90, windowSeconds: 60 },
  scan: { name: "scan", max: 12, windowSeconds: 60 * 60 },
  ai: { name: "ai", max: 40, windowSeconds: 60 * 60 },
} satisfies Record<string, Limit>;

/**
 * Fixed-window counter stored in Postgres, so limits hold across serverless instances.
 * Throws a 429 ApiError when the caller is over the limit.
 */
export async function enforceLimit(limit: Limit, identity: string) {
  const key = `${limit.name}:${identity}`;
  const windowStart = sql`now() - make_interval(secs => ${limit.windowSeconds})`;

  const [row] = await db
    .insert(apiRateLimit)
    .values({ key, count: 1, windowStart: new Date() })
    .onConflictDoUpdate({
      target: apiRateLimit.key,
      set: {
        count: sql`case when ${apiRateLimit.windowStart} < ${windowStart} then 1 else ${apiRateLimit.count} + 1 end`,
        windowStart: sql`case when ${apiRateLimit.windowStart} < ${windowStart} then now() else ${apiRateLimit.windowStart} end`,
      },
    })
    .returning({ count: apiRateLimit.count });

  if (row && row.count > limit.max) throw tooMany();
}

export function clientIp(headers: Headers) {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
