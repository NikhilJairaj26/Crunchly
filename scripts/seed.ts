/**
 * Fills the database with demo cooks and recipes.
 * Run with: npm run db:seed   (safe to re-run; it clears demo users first)
 * Demo login for any cook: <username>@demo.crunchly.app / crunchly-demo
 */
import { hashPassword } from "better-auth/crypto";
import { eq, like as likeOp, sql } from "drizzle-orm";

import { closeDb, db } from "../lib/db";
import { account, comment, follow, fridgeItem, like, notification, recipe, save, user } from "../lib/db/schema";
import { createRecipe } from "../lib/services/recipes";
import { logCook } from "../lib/services/cook-log";
import type { GearKey } from "../lib/kitchen";
import { chats, comments, cooked, cooks, extras, fridges, photos, questions, recipes, shelves } from "./seed-data";
import { answerQuestion, askQuestion, markSolved, setHelpful } from "../lib/services/help";
import { sendMessage } from "../lib/services/messages";
import { createCollection, setInCollection } from "../lib/services/collections";
import { explainDbError } from "./db-errors";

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
      kitchenGear: c.gear,
      diet: c.diet,
      onboardedAt: new Date(),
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
        coverUrl: photos[r.title] ?? null,
        prepMinutes: r.prep,
        cookMinutes: r.cook,
        servings: r.servings,
        difficulty: r.difficulty,
        cuisine: r.cuisine,
        tags: r.tags,
        gear: (extras[r.title]?.gear ?? []) as GearKey[],
        costPerServing: extras[r.title]?.cost ?? null,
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

  // A cook answering on their own recipe replies to the note before it.
  const lastNote = new Map<string, string>();
  for (const [i, [author, title, body]] of comments.entries()) {
    const recipeId = recipeIds.get(title)!;
    const isAuthor = recipes.find((r) => r.title === title)?.author === author;
    const parentId = isAuthor ? (lastNote.get(recipeId) ?? null) : null;
    const [row] = await db
      .insert(comment)
      .values({ authorId: ids.get(author)!, recipeId, body, parentId, createdAt: new Date(now - (comments.length - i) * 1000 * 60 * 47) })
      .returning({ id: comment.id });
    if (!parentId) lastNote.set(recipeId, row.id);
  }

  // "I made this", spread over the last week so the streak stamps show up.
  for (const [cook, title, daysAgo, note] of cooked) {
    const made = await logCook(ids.get(cook)!, recipeIds.get(title)!, { note }, { trustImages: true });
    const when = new Date(now - daysAgo * 24 * 3600 * 1000 - 3 * 3600 * 1000);
    await db.execute(sql`update cook_log set created_at = ${when.toISOString()} where id = ${made.cookLogId}`);
    await db.execute(sql`update comment set created_at = ${when.toISOString()} where id = ${made.id}`);
    await db.execute(sql`update ${notification} set created_at = ${when.toISOString()} where cook_log_id = ${made.cookLogId}`);
  }

  for (const [cook, items] of Object.entries(fridges)) {
    await db.insert(fridgeItem).values(items.map((item) => ({ userId: ids.get(cook)!, item })));
  }

  // Kitchen help: questions with answers, some marked as what worked.
  for (const [i, [asker, title, body, about, tags, answers, solved]] of questions.entries()) {
    const q = await askQuestion(ids.get(asker)!, { title, body, tags, recipeId: about ? recipeIds.get(about)! : null });
    const when = new Date(now - (questions.length - i) * 1000 * 60 * 60 * 9);
    await db.execute(sql`update question set created_at = ${when.toISOString()}, last_activity_at = ${when.toISOString()} where id = ${q.id}`);
    const answerIds: string[] = [];
    for (const [cook, text, helpers] of answers) {
      const a = await answerQuestion(ids.get(cook)!, q.id, { body: text });
      answerIds.push(a.id);
      for (const h of helpers) if (h !== cook) await setHelpful(ids.get(h)!, a.id, true);
    }
    if (solved != null) await markSolved(ids.get(asker)!, q.id, answerIds[solved]);
  }

  for (const [cook, name, titles] of shelves) {
    const shelf = await createCollection(ids.get(cook)!, name);
    for (const t of titles) await setInCollection(ids.get(cook)!, shelf.id, recipeIds.get(t)!, true);
  }

  for (const [from, to, text, about, minutesAgo] of chats) {
    const { id } = await sendMessage(ids.get(from)!, to, { body: text, recipeId: about ? recipeIds.get(about)! : null });
    const when = new Date(now - minutesAgo * 60_000).toISOString();
    await db.execute(sql`update message set created_at = ${when}, updated_at = ${when} where id = ${id}`);
    await db.execute(sql`update conversation set last_message_at = ${when} where id = (select conversation_id from message where id = ${id})`);
  }

  // Notifications, generated from the likes, follows and comments above.
  await db.execute(sql`
    insert into ${notification} (id, user_id, actor_id, type, recipe_id, dedupe_key, read, created_at)
    select gen_random_uuid()::text, r.author_id, l.user_id, 'like', r.id, 'like:' || l.user_id || ':' || r.id,
           random() < 0.5, now() - (random() * interval '6 days')
    from ${like} l join ${recipe} r on r.id = l.recipe_id
    where l.user_id <> r.author_id`);
  await db.execute(sql`
    insert into ${notification} (id, user_id, actor_id, type, dedupe_key, read, created_at)
    select gen_random_uuid()::text, f.following_id, f.follower_id, 'follow', 'follow:' || f.follower_id || ':' || f.following_id,
           random() < 0.5, now() - (random() * interval '9 days')
    from ${follow} f`);
  await db.execute(sql`
    insert into ${notification} (id, user_id, actor_id, type, recipe_id, comment_id, read, created_at)
    select gen_random_uuid()::text, r.author_id, c.author_id, 'comment', r.id, c.id, false, now() - (random() * interval '2 days')
    from ${comment} c join ${recipe} r on r.id = c.recipe_id
    where c.author_id <> r.author_id and c.cook_log_id is null`);

  // Recount denormalised counters from the source tables.
  await db.execute(sql`
    update ${recipe} r set
      like_count = (select count(*) from ${like} l where l.recipe_id = r.id),
      save_count = (select count(*) from ${save} s where s.recipe_id = r.id),
      comment_count = (select count(*) from ${comment} c where c.recipe_id = r.id and c.deleted_at is null)
    where r.id in ${allRecipes.length ? sql`(${sql.join(allRecipes.map((id) => sql`${id}`), sql`, `)})` : sql`(null)`}`);

  console.log(`Done. Log in as meera_cooks@${DEMO_DOMAIN} / ${PASSWORD}`);
  await closeDb();
}

main().catch(async (e) => {
  console.error(explainDbError(e, process.env.DATABASE_URL ?? ""));
  await closeDb().catch(() => {});
  process.exit(1);
});
