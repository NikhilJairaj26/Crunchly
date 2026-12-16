import { cache } from "react";
import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { recipe, user } from "@/lib/db/schema";

/** Public, cacheable facts about a recipe for <head> tags and share images. */
export const getRecipeMeta = cache(async (slug: string) => {
  const [row] = await db
    .select({ title: recipe.title, summary: recipe.summary, coverUrl: recipe.coverUrl, author: user.name, cuisine: recipe.cuisine })
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(and(eq(recipe.slug, slug), eq(recipe.status, "published")))
    .limit(1);
  return row ?? null;
});
