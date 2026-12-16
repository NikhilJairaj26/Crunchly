import "server-only";
import { and, desc, eq, isNull, not, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { comment, cookLog, notification, recipe, user } from "@/lib/db/schema";
import { notFound } from "@/lib/api/errors";
import type { CookLog, UserSummary } from "@/lib/types";
import { getRecipeById } from "./recipes";
import { assertOwnImage, blockedBetween } from "./shared";

/** "I made this": logs the cook and pins it to the recipe's notes, optionally with your photo. Returns the note's id. */
export async function logCook(
  userId: string,
  recipeId: string,
  input: { photoUrl?: string | null; note?: string | null },
  opts: { trustImages?: boolean } = {},
) {
  const target = await getRecipeById(recipeId, userId);
  if (!target || target.status !== "published") throw notFound("Recipe");
  if (!opts.trustImages) assertOwnImage(input.photoUrl, userId);

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(cookLog)
      .values({ userId, recipeId, photoUrl: input.photoUrl ?? null, note: input.note ?? null })
      .returning({ id: cookLog.id, createdAt: cookLog.createdAt });
    const [note] = await tx
      .insert(comment)
      .values({ recipeId, authorId: userId, body: input.note ?? "", cookLogId: created.id, createdAt: created.createdAt })
      .returning({ id: comment.id });
    await tx
      .update(recipe)
      .set({ madeCount: sql`${recipe.madeCount} + 1`, commentCount: sql`${recipe.commentCount} + 1` })
      .where(eq(recipe.id, recipeId));
    if (target.author.id !== userId) {
      await tx.insert(notification).values({ userId: target.author.id, actorId: userId, type: "made", recipeId, commentId: note.id, cookLogId: created.id });
    }
    return { id: note.id, cookLogId: created.id };
  });
}

const cols = {
  id: cookLog.id,
  photoUrl: cookLog.photoUrl,
  note: cookLog.note,
  createdAt: cookLog.createdAt,
  userId: user.id,
  username: user.username,
  name: user.name,
  image: user.image,
  recipeId: recipe.id,
  slug: recipe.slug,
  title: recipe.title,
  coverUrl: recipe.coverUrl,
  hidden: sql<boolean>`${comment.deletedAt} is not null`,
};

type Row = { [K in keyof typeof cols]: unknown } & {
  id: string;
  photoUrl: string | null;
  note: string | null;
  createdAt: Date;
  userId: string;
  username: string | null;
  name: string;
  image: string | null;
  recipeId: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  hidden: boolean;
};

function toLog(r: Row, viewerId: string | null): CookLog {
  // A note that was taken down stays visible to the cook who wrote it, nobody else.
  const hide = r.hidden && viewerId !== r.userId;
  return {
    id: r.id,
    photoUrl: hide ? null : r.photoUrl,
    note: hide ? null : r.note,
    createdAt: r.createdAt.toISOString(),
    cook: { id: r.userId, username: r.username ?? "", name: r.name, image: r.image },
    recipe: { id: r.recipeId, slug: r.slug, title: r.title, coverUrl: r.coverUrl },
    canDelete: viewerId === r.userId,
  };
}

/** Who has made this recipe: each cook once, latest first, and how many cooks in all. */
export async function listMadeBy(recipeId: string, limit = 8): Promise<{ cooks: UserSummary[]; total: number }> {
  const rows = await db
    .select({ id: user.id, username: user.username, name: user.name, image: user.image, total: sql<number>`(count(*) over ())::int` })
    .from(cookLog)
    .innerJoin(user, eq(user.id, cookLog.userId))
    .where(eq(cookLog.recipeId, recipeId))
    .groupBy(user.id)
    .orderBy(desc(sql`max(${cookLog.createdAt})`))
    .limit(limit);
  return { cooks: rows.map((u) => ({ id: u.id, username: u.username ?? "", name: u.name, image: u.image })), total: rows[0]?.total ?? 0 };
}

/** What one cook has made, newest first, for their profile. */
export async function listCooksBy(userId: string, viewerId: string | null, limit = 12): Promise<CookLog[]> {
  const rows = await db
    .select(cols)
    .from(cookLog)
    .innerJoin(user, eq(user.id, cookLog.userId))
    .innerJoin(recipe, eq(recipe.id, cookLog.recipeId))
    .leftJoin(comment, eq(comment.cookLogId, cookLog.id))
    .where(and(eq(cookLog.userId, userId), eq(recipe.status, "published"), not(blockedBetween(viewerId, recipe.authorId))))
    .orderBy(desc(cookLog.createdAt))
    .limit(limit);
  return rows.map((r) => toLog(r as Row, viewerId));
}

/** The last few things people made, one per cook and per dish, for the front page. */
export async function latestMade(viewerId: string | null, limit = 10): Promise<CookLog[]> {
  const rows = await db
    .select(cols)
    .from(cookLog)
    .innerJoin(user, eq(user.id, cookLog.userId))
    .innerJoin(recipe, eq(recipe.id, cookLog.recipeId))
    .innerJoin(comment, and(eq(comment.cookLogId, cookLog.id), isNull(comment.deletedAt)))
    .where(and(eq(recipe.status, "published"), not(blockedBetween(viewerId, cookLog.userId)), not(blockedBetween(viewerId, recipe.authorId))))
    .orderBy(desc(cookLog.createdAt))
    .limit(60);
  const seen = new Set<string>();
  const fresh = (rows as Row[]).filter((r) => {
    if (seen.has(r.userId) || seen.has(r.recipeId)) return false;
    seen.add(r.userId).add(r.recipeId);
    return true;
  });
  return fresh.slice(0, limit).map((r) => toLog(r, viewerId));
}
