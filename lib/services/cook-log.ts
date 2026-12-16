import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { cookLog, notification, recipe, user } from "@/lib/db/schema";
import { forbidden, notFound } from "@/lib/api/errors";
import type { CookLog } from "@/lib/types";
import { getRecipeById } from "./recipes";
import { assertOwnImage } from "./shared";

/** "I made this": log that you cooked a recipe, optionally with your photo and a note. */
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
    await tx
      .update(recipe)
      .set({ madeCount: sql`${recipe.madeCount} + 1` })
      .where(eq(recipe.id, recipeId));
    if (target.author.id !== userId) {
      await tx.insert(notification).values({ userId: target.author.id, actorId: userId, type: "made", recipeId, cookLogId: created.id });
    }
    return { id: created.id };
  });
}

export async function deleteCookLog(id: string, userId: string) {
  const found = await db.query.cookLog.findFirst({ where: eq(cookLog.id, id), columns: { id: true, userId: true, recipeId: true } });
  if (!found) throw notFound("Cook");
  if (found.userId !== userId) throw forbidden();
  await db.transaction(async (tx) => {
    await tx.delete(cookLog).where(eq(cookLog.id, id));
    await tx
      .update(recipe)
      .set({ madeCount: sql`greatest(${recipe.madeCount} - 1, 0)` })
      .where(eq(recipe.id, found.recipeId));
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
};

function toLog(r: Row, viewerId: string | null): CookLog {
  return {
    id: r.id,
    photoUrl: r.photoUrl,
    note: r.note,
    createdAt: r.createdAt.toISOString(),
    cook: { id: r.userId, username: r.username ?? "", name: r.name, image: r.image },
    recipe: { id: r.recipeId, slug: r.slug, title: r.title },
    canDelete: viewerId === r.userId,
  };
}

/** Cooks who made this recipe, newest first. */
export async function listCookLogs(recipeId: string, viewerId: string | null, limit = 12): Promise<CookLog[]> {
  const rows = await db
    .select(cols)
    .from(cookLog)
    .innerJoin(user, eq(user.id, cookLog.userId))
    .innerJoin(recipe, eq(recipe.id, cookLog.recipeId))
    .where(eq(cookLog.recipeId, recipeId))
    .orderBy(desc(cookLog.createdAt))
    .limit(limit);
  return rows.map((r) => toLog(r as Row, viewerId));
}

/** What one cook has made, newest first, for their profile. */
export async function listCooksBy(userId: string, viewerId: string | null, limit = 12): Promise<CookLog[]> {
  const rows = await db
    .select(cols)
    .from(cookLog)
    .innerJoin(user, eq(user.id, cookLog.userId))
    .innerJoin(recipe, eq(recipe.id, cookLog.recipeId))
    .where(and(eq(cookLog.userId, userId), eq(recipe.status, "published")))
    .orderBy(desc(cookLog.createdAt))
    .limit(limit);
  return rows.map((r) => toLog(r as Row, viewerId));
}
