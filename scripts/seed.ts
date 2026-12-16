/**
 * Fills the database with demo cooks and recipes.
 * Run with: npm run db:seed   (safe to re-run; it clears demo users first)
 * Demo login for any cook: <username>@demo.crunchly.app / crunchly-demo
 */
import { hashPassword } from "better-auth/crypto";
import { eq, like as likeOp, sql } from "drizzle-orm";

import { db } from "../lib/db";
import { account, comment, follow, like, recipe, save, user } from "../lib/db/schema";
import { createRecipe } from "../lib/services/recipes";
import { comments, cooks, recipes } from "./seed-data";

const DEMO_DOMAIN = "demo.crunchly.app";
const PASSWORD = "crunchly-demo";

async function main() {
  console.log("Clearing old demo data…");
  await db.delete(user).where(likeOp(user.email, `%@${DEMO_DOMAIN}`));

  const hash = await hashPassword(PASSWORD);
  const ids = new Map<string, string>();

  for (const c of cooks) {
    const id = crypto.randomUUID();
    ids.set(c.username, id);
    await db.insert(user).values({
      id,
      name: c.name,
      email: `${c.username}@${DEMO_DOMAIN}`,
      emailVerified: true,
      username: c.username,
      displayUsername: c.displayUsername,
      bio: c.bio,
      location: c.location,
    });
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: hash,
    });
  }
  console.log(`Created ${cooks.length} cooks`);

  // Spread publish times over the last few weeks so the feed looks lived-in.
  const recipeIds = new Map<string, string>();
  const now = Date.now();
  for (const [i, r] of recipes.entries()) {
    const created = await createRecipe(
      ids.get(r.author)!,
      {
        title: r.title,
        summary: r.summary,
        coverUrl: null,
        prepMinutes: r.prep,
        cookMinutes: r.cook,
        servings: r.servings,
        difficulty: r.difficulty,
        cuisine: r.cuisine,
        tags: r.tags,
        status: "published",
        ingredients: r.ingredients.map(([quantity, unit, name, note]) => ({ quantity, unit, name, note: note ?? null })),
        steps: r.steps.map((s) => (Array.isArray(s) ? { body: s[0], timerMinutes: s[1] } : { body: s, timerMinutes: null })),
      },
      { trustImages: true },
    );
    const when = new Date(now - (recipes.length - i) * 1000 * 60 * 60 * 31);
    await db.update(recipe).set({ publishedAt: when, createdAt: when }).where(eq(recipe.id, created.id));
    recipeIds.set(r.title, created.id);
  }
  console.log(`Created ${recipes.length} recipes`);

  // Everyone follows a few people.
  const usernames = [...ids.keys()];
  for (const [i, u] of usernames.entries()) {
    for (const offset of [1, 2, 4]) {
      const other = usernames[(i + offset) % usernames.length];
      await db.insert(follow).values({ followerId: ids.get(u)!, followingId: ids.get(other)! }).onConflictDoNothing();
    }
  }

  // Likes and saves, deterministic so screenshots are repeatable.
  const allRecipes = [...recipeIds.values()];
  for (const [i, u] of usernames.entries()) {
    for (const [j, rid] of allRecipes.entries()) {
      if ((i * 7 + j * 3) % 5 < 3) await db.insert(like).values({ userId: ids.get(u)!, recipeId: rid }).onConflictDoNothing();
      if ((i + j) % 4 === 0) await db.insert(save).values({ userId: ids.get(u)!, recipeId: rid }).onConflictDoNothing();
    }
  }

  for (const [author, title, body] of comments) {
    await db.insert(comment).values({ authorId: ids.get(author)!, recipeId: recipeIds.get(title)!, body });
  }

  // Recount denormalised counters from the source tables.
  await db.execute(sql`
    update ${recipe} r set
      like_count = (select count(*) from ${like} l where l.recipe_id = r.id),
      save_count = (select count(*) from ${save} s where s.recipe_id = r.id),
      comment_count = (select count(*) from ${comment} c where c.recipe_id = r.id and c.deleted_at is null)
    where r.id in ${allRecipes.length ? sql`(${sql.join(allRecipes.map((id) => sql`${id}`), sql`, `)})` : sql`(null)`}`);

  console.log(`Done. Log in as meera_cooks@${DEMO_DOMAIN} / ${PASSWORD}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
