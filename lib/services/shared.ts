import "server-only";
import { and, eq, exists, or, sql, type SQL, type AnyColumn } from "drizzle-orm";

import { db } from "@/lib/db";
import { block } from "@/lib/db/schema";
import { badRequest } from "@/lib/api/errors";
import { env } from "@/lib/env";

/** True when either user has blocked the other. */
export function blockedBetween(viewerId: string | null | undefined, otherId: AnyColumn | string): SQL {
  if (!viewerId) return sql`false`;
  return exists(
    db
      .select({ one: sql`1` })
      .from(block)
      .where(
        or(
          and(eq(block.blockerId, viewerId), eq(block.blockedId, otherId as AnyColumn)),
          and(eq(block.blockerId, otherId as AnyColumn), eq(block.blockedId, viewerId)),
        ),
      ),
  );
}

export function encodeCursor(date: Date | string, id: string) {
  const iso = typeof date === "string" ? date : date.toISOString();
  return Buffer.from(`${iso}|${id}`).toString("base64url");
}

export function decodeCursor(cursor: string | undefined) {
  if (!cursor) return null;
  try {
    const [iso, id] = Buffer.from(cursor, "base64url").toString().split("|");
    const date = new Date(iso);
    if (!id || Number.isNaN(date.getTime())) throw new Error();
    return { date, id };
  } catch {
    throw badRequest("Invalid cursor.");
  }
}

export function iso(date: Date | null | undefined) {
  return date ? date.toISOString() : null;
}

/**
 * Images must come from this app's own Cloudinary folder for that user.
 * This stops people pointing recipes at arbitrary third-party URLs.
 */
export function assertOwnImage(url: string | null | undefined, userId: string) {
  if (!url) return;
  const cloud = env.cloudinary?.cloudName;
  const ok =
    cloud &&
    url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`) &&
    url.includes(`/crunchly/u/${userId}/`);
  if (!ok) throw badRequest("Images must be uploaded through CrunchLy.", { image: "Upload the image again." });
}

export function slugify(title: string) {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60)
    .replace(/-$/, "");
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base || "recipe"}-${suffix}`;
}
