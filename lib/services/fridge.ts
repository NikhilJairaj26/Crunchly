import "server-only";
import { and, asc, eq, inArray, notInArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { fridgeItem } from "@/lib/db/schema";
import type { DietKey } from "@/lib/kitchen";
import type { FridgeMatch } from "@/lib/types";
import { recipesForFridge, STAPLES } from "./recipes";

export async function getFridge(userId: string): Promise<string[]> {
  const rows = await db.select({ item: fridgeItem.item }).from(fridgeItem).where(eq(fridgeItem.userId, userId)).orderBy(asc(fridgeItem.createdAt));
  return rows.map((r) => r.item);
}

/** Replaces the fridge with exactly these items, keeping the original "added" time of ones already there. */
export async function setFridge(userId: string, items: string[]): Promise<string[]> {
  await db.transaction(async (tx) => {
    if (items.length) {
      await tx.delete(fridgeItem).where(and(eq(fridgeItem.userId, userId), notInArray(fridgeItem.item, items)));
      await tx
        .insert(fridgeItem)
        .values(items.map((item) => ({ userId, item })))
        .onConflictDoNothing();
    } else {
      await tx.delete(fridgeItem).where(eq(fridgeItem.userId, userId));
    }
  });
  return getFridge(userId);
}

export async function addToFridge(userId: string, items: string[]) {
  if (items.length) await db.insert(fridgeItem).values(items.map((item) => ({ userId, item }))).onConflictDoNothing();
  return getFridge(userId);
}

export async function removeFromFridge(userId: string, items: string[]) {
  if (items.length) await db.delete(fridgeItem).where(and(eq(fridgeItem.userId, userId), inArray(fridgeItem.item, items)));
  return getFridge(userId);
}

/**
 * What you can cook with what you have. Staples (salt, oil, basic spices) are assumed.
 * Ready-to-cook first, then "missing one thing", up to three missing.
 */
export async function matchFridge(
  items: string[],
  opts: { viewerId: string | null; gear: string[]; diet: DietKey; maxMissing?: number; limit?: number },
): Promise<FridgeMatch[]> {
  const have = new Set(items);
  if (!have.size) return [];
  const maxMissing = opts.maxMissing ?? 3;
  const candidates = await recipesForFridge(opts.viewerId, { gear: opts.gear, diet: opts.diet });
  const matches: (FridgeMatch & { score: number })[] = [];
  for (const { card, keys } of candidates) {
    const needed = [...keys].filter((k) => !STAPLES.has(k));
    if (!needed.length) continue;
    const got = needed.filter((k) => have.has(k));
    const missing = needed.filter((k) => !have.has(k));
    if (!got.length || missing.length > maxMissing) continue;
    // Fewer missing first; among equals, recipes that use more of what you have.
    const score = missing.length * 100 - got.length * 10 - Math.min(card.likeCount, 9);
    matches.push({ recipe: card, have: got, missing, score });
  }
  return matches
    .sort((a, b) => a.score - b.score)
    .slice(0, opts.limit ?? 24)
    .map(({ recipe, have: h, missing }) => ({ recipe, have: h, missing }));
}
