import "server-only";
import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { collection, collectionItem, cookLog, recipe, save } from "@/lib/db/schema";
import { badRequest, notFound } from "@/lib/api/errors";
import type { Collection, RecipeCard } from "@/lib/types";
import { recipesByIds, setSave } from "./recipes";

const MAX_COLLECTIONS = 30;

async function owned(userId: string, id: string) {
  const c = await db.query.collection.findFirst({ where: and(eq(collection.id, id), eq(collection.userId, userId)) });
  if (!c) throw notFound("Collection");
  return c;
}

/** Your collections with how many recipes each holds and up to four cover photos. */
export async function listCollections(userId: string): Promise<Collection[]> {
  const rows = await db
    .select({ id: collection.id, name: collection.name, n: count(collectionItem.recipeId) })
    .from(collection)
    .leftJoin(collectionItem, eq(collectionItem.collectionId, collection.id))
    .where(eq(collection.userId, userId))
    .groupBy(collection.id)
    .orderBy(asc(collection.createdAt));
  if (!rows.length) return [];
  const covers = await db
    .select({ collectionId: collectionItem.collectionId, coverUrl: recipe.coverUrl })
    .from(collectionItem)
    .innerJoin(recipe, eq(recipe.id, collectionItem.recipeId))
    .where(and(inArray(collectionItem.collectionId, rows.map((r) => r.id)), sql`${recipe.coverUrl} is not null`))
    .orderBy(desc(collectionItem.createdAt));
  const byId = new Map<string, string[]>();
  for (const c of covers) {
    const list = byId.get(c.collectionId) ?? [];
    if (list.length < 4 && c.coverUrl) list.push(c.coverUrl);
    byId.set(c.collectionId, list);
  }
  return rows.map((r) => ({ id: r.id, name: r.name, count: r.n, covers: byId.get(r.id) ?? [] }));
}

export async function createCollection(userId: string, name: string): Promise<Collection> {
  const [{ n }] = await db.select({ n: count() }).from(collection).where(eq(collection.userId, userId));
  if (n >= MAX_COLLECTIONS) throw badRequest(`You can have up to ${MAX_COLLECTIONS} collections.`);
  const [created] = await db
    .insert(collection)
    .values({ userId, name })
    .onConflictDoNothing()
    .returning({ id: collection.id, name: collection.name });
  if (!created) throw badRequest("You already have a collection with that name.");
  return { ...created, count: 0, covers: [] };
}

export async function renameCollection(userId: string, id: string, name: string) {
  await owned(userId, id);
  const clash = await db.query.collection.findFirst({ where: and(eq(collection.userId, userId), eq(collection.name, name)) });
  if (clash && clash.id !== id) throw badRequest("You already have a collection with that name.");
  await db.update(collection).set({ name }).where(eq(collection.id, id));
}

export async function deleteCollection(userId: string, id: string) {
  await owned(userId, id);
  // Recipes stay saved; only the shelf goes.
  await db.delete(collection).where(eq(collection.id, id));
}

/** Puts a recipe on a shelf (saving it if it wasn't already) or takes it off. */
export async function setInCollection(userId: string, id: string, recipeId: string, on: boolean) {
  await owned(userId, id);
  if (on) {
    await setSave(recipeId, userId, true);
    await db.insert(collectionItem).values({ collectionId: id, recipeId }).onConflictDoNothing();
  } else {
    await db.delete(collectionItem).where(and(eq(collectionItem.collectionId, id), eq(collectionItem.recipeId, recipeId)));
  }
}

/** Which of your collections a recipe is in. */
export async function collectionsForRecipe(userId: string, recipeId: string): Promise<string[]> {
  const rows = await db
    .select({ id: collectionItem.collectionId })
    .from(collectionItem)
    .innerJoin(collection, eq(collection.id, collectionItem.collectionId))
    .where(and(eq(collection.userId, userId), eq(collectionItem.recipeId, recipeId)));
  return rows.map((r) => r.id);
}

/** Taking a recipe out of your box also takes it off every shelf. */
export async function removeFromAllCollections(userId: string, recipeId: string) {
  const ids = (await db.select({ id: collection.id }).from(collection).where(eq(collection.userId, userId))).map((r) => r.id);
  if (ids.length) await db.delete(collectionItem).where(and(inArray(collectionItem.collectionId, ids), eq(collectionItem.recipeId, recipeId)));
}

export async function collectionRecipes(userId: string, id: string): Promise<{ collection: Collection; items: RecipeCard[] }> {
  const c = await owned(userId, id);
  const rows = await db
    .select({ recipeId: collectionItem.recipeId })
    .from(collectionItem)
    .where(eq(collectionItem.collectionId, id))
    .orderBy(desc(collectionItem.createdAt));
  const cards = await recipesByIds(rows.map((r) => r.recipeId), userId);
  const byId = new Map(cards.map((r) => [r.id, r]));
  const items = rows.map((r) => byId.get(r.recipeId)).filter((r): r is RecipeCard => Boolean(r));
  return { collection: { id: c.id, name: c.name, count: items.length, covers: [] }, items };
}

/** Recipes you've logged with "I made this", most recent first, each once. */
export async function cookedRecipes(userId: string): Promise<RecipeCard[]> {
  const rows = await db
    .select({ recipeId: cookLog.recipeId, last: sql<Date>`max(${cookLog.createdAt})` })
    .from(cookLog)
    .where(eq(cookLog.userId, userId))
    .groupBy(cookLog.recipeId)
    .orderBy(desc(sql`max(${cookLog.createdAt})`))
    .limit(120);
  const cards = await recipesByIds(rows.map((r) => r.recipeId), userId);
  const byId = new Map(cards.map((r) => [r.id, r]));
  return rows.map((r) => byId.get(r.recipeId)).filter((r): r is RecipeCard => Boolean(r));
}

export async function boxCounts(userId: string) {
  const [[saved], [cooked]] = await Promise.all([
    db.select({ n: count() }).from(save).where(eq(save.userId, userId)),
    db.select({ n: sql<number>`count(distinct ${cookLog.recipeId})::int` }).from(cookLog).where(eq(cookLog.userId, userId)),
  ]);
  return { saved: saved.n, cooked: cooked.n };
}
