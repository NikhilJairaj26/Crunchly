import "server-only";
import { and, asc, desc, eq, exists, ilike, inArray, lt, not, or, sql, type SQL } from "drizzle-orm";

import { db, rows as sqlRows } from "@/lib/db";
import { follow, ingredient, like, notification, recipe, save, step, user } from "@/lib/db/schema";
import { forbidden, notFound } from "@/lib/api/errors";
import type { RecipeInput } from "@/lib/validation";
import type { Page, RecipeCard, RecipeDetail } from "@/lib/types";
import { assertOwnImage, blockedBetween, decodeCursor, encodeCursor, iso, slugify } from "./shared";

const PUBLISHED = eq(recipe.status, "published");

function cardSelect(viewerId: string | null) {
  return {
    id: recipe.id,
    slug: recipe.slug,
    title: recipe.title,
    summary: recipe.summary,
    coverUrl: recipe.coverUrl,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    difficulty: recipe.difficulty,
    cuisine: recipe.cuisine,
    tags: recipe.tags,
    likeCount: recipe.likeCount,
    commentCount: recipe.commentCount,
    saveCount: recipe.saveCount,
    status: recipe.status,
    publishedAt: recipe.publishedAt,
    createdAt: recipe.createdAt,
    authorId: user.id,
    authorUsername: user.username,
    authorName: user.name,
    authorImage: user.image,
    likedByMe: viewerId
      ? exists(db.select({ one: sql`1` }).from(like).where(and(eq(like.recipeId, recipe.id), eq(like.userId, viewerId))))
      : sql<boolean>`false`,
    savedByMe: viewerId
      ? exists(db.select({ one: sql`1` }).from(save).where(and(eq(save.recipeId, recipe.id), eq(save.userId, viewerId))))
      : sql<boolean>`false`,
  };
}

type CardRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  coverUrl: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisine: string | null;
  tags: string[];
  likeCount: number;
  commentCount: number;
  saveCount: number;
  status: "draft" | "published";
  publishedAt: Date | null;
  createdAt: Date;
  authorId: string;
  authorUsername: string | null;
  authorName: string;
  authorImage: string | null;
  likedByMe: unknown;
  savedByMe: unknown;
};

function toCard(row: CardRow): RecipeCard {
  const total = (row.prepMinutes ?? 0) + (row.cookMinutes ?? 0);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    coverUrl: row.coverUrl,
    totalMinutes: total > 0 ? total : null,
    servings: row.servings,
    difficulty: row.difficulty,
    cuisine: row.cuisine,
    tags: row.tags,
    likeCount: row.likeCount,
    commentCount: row.commentCount,
    saveCount: row.saveCount,
    likedByMe: Boolean(row.likedByMe),
    savedByMe: Boolean(row.savedByMe),
    status: row.status,
    publishedAt: iso(row.publishedAt),
    author: {
      id: row.authorId,
      username: row.authorUsername ?? "",
      name: row.authorName,
      image: row.authorImage,
    },
  };
}

function page(rows: CardRow[], limit: number, dateOf: (r: CardRow) => Date): Page<RecipeCard> {
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  return {
    items: items.map(toCard),
    nextCursor: hasMore && last ? encodeCursor(dateOf(last), last.id) : null,
  };
}

function afterCursor(cursor: string | undefined, dateColumn: typeof recipe.publishedAt | typeof recipe.createdAt) {
  const c = decodeCursor(cursor);
  if (!c) return undefined;
  return or(lt(dateColumn, c.date), and(eq(dateColumn, c.date), lt(recipe.id, c.id)));
}

/* ------------------------------------------------------------------ Lists */

export async function listFeed(opts: {
  viewerId: string | null;
  tab: "explore" | "following";
  tag?: string;
  cursor?: string;
  limit: number;
}): Promise<Page<RecipeCard>> {
  const filters: (SQL | undefined)[] = [
    PUBLISHED,
    not(blockedBetween(opts.viewerId, recipe.authorId)),
    afterCursor(opts.cursor, recipe.publishedAt),
  ];

  if (opts.tag) filters.push(sql`${opts.tag} = any(${recipe.tags})`);

  if (opts.tab === "following") {
    if (!opts.viewerId) return { items: [], nextCursor: null };
    filters.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(follow)
          .where(and(eq(follow.followerId, opts.viewerId), eq(follow.followingId, recipe.authorId))),
      ),
    );
  }

  const rows = await db
    .select(cardSelect(opts.viewerId))
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(and(...filters))
    .orderBy(desc(recipe.publishedAt), desc(recipe.id))
    .limit(opts.limit + 1);

  return page(rows, opts.limit, (r) => r.publishedAt!);
}

export async function listByAuthor(opts: {
  authorId: string;
  viewerId: string | null;
  cursor?: string;
  limit: number;
}): Promise<Page<RecipeCard>> {
  const isOwner = opts.viewerId === opts.authorId;
  const rows = await db
    .select(cardSelect(opts.viewerId))
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(
      and(
        eq(recipe.authorId, opts.authorId),
        isOwner ? undefined : PUBLISHED,
        afterCursor(opts.cursor, recipe.createdAt),
      ),
    )
    .orderBy(desc(recipe.createdAt), desc(recipe.id))
    .limit(opts.limit + 1);

  return page(rows, opts.limit, (r) => r.createdAt);
}

export async function listSaved(opts: { viewerId: string; cursor?: string; limit: number }) {
  const c = decodeCursor(opts.cursor);
  const rows = await db
    .select({ ...cardSelect(opts.viewerId), savedAt: save.createdAt })
    .from(save)
    .innerJoin(recipe, eq(recipe.id, save.recipeId))
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(
      and(
        eq(save.userId, opts.viewerId),
        PUBLISHED,
        c ? or(lt(save.createdAt, c.date), and(eq(save.createdAt, c.date), lt(recipe.id, c.id))) : undefined,
      ),
    )
    .orderBy(desc(save.createdAt), desc(recipe.id))
    .limit(opts.limit + 1);

  return page(rows, opts.limit, (r) => (r as CardRow & { savedAt: Date }).savedAt);
}

export async function searchRecipes(opts: { q: string; viewerId: string | null; limit: number }) {
  const term = `%${opts.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
  const rows = await db
    .select(cardSelect(opts.viewerId))
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(
      and(
        PUBLISHED,
        not(blockedBetween(opts.viewerId, recipe.authorId)),
        or(
          ilike(recipe.title, term),
          ilike(recipe.summary, term),
          ilike(recipe.cuisine, term),
          sql`exists (select 1 from unnest(${recipe.tags}) t where t ilike ${term})`,
          exists(
            db
              .select({ one: sql`1` })
              .from(ingredient)
              .where(and(eq(ingredient.recipeId, recipe.id), ilike(ingredient.name, term))),
          ),
        ),
      ),
    )
    .orderBy(desc(recipe.likeCount), desc(recipe.publishedAt))
    .limit(opts.limit);
  return rows.map(toCard);
}

export async function popularTags(limit = 12) {
  const rows = await sqlRows<{ tag: string; uses: number }>(sql`
    select tag, count(*)::int as uses
    from ${recipe}, unnest(${recipe.tags}) as tag
    where ${recipe.status} = 'published'
    group by tag order by uses desc, tag asc limit ${limit}`);
  return Array.from(rows).map((r) => r.tag);
}

/* ----------------------------------------------------------------- Detail */

async function loadDetail(where: SQL, viewerId: string | null): Promise<RecipeDetail | null> {
  const [row] = await db
    .select({ ...cardSelect(viewerId), servings: recipe.servings, updatedAt: recipe.updatedAt })
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(where)
    .limit(1);
  if (!row) return null;

  const isOwner = viewerId === row.authorId;
  if (row.status !== "published" && !isOwner) return null;

  if (!isOwner && viewerId) {
    const [blocked] = await sqlRows<{ b: boolean }>(
      sql`select ${blockedBetween(viewerId, row.authorId)} as b`,
    );
    if (blocked?.b) return null;
  }

  const [ingredients, steps] = await Promise.all([
    db.select().from(ingredient).where(eq(ingredient.recipeId, row.id)).orderBy(asc(ingredient.position)),
    db.select().from(step).where(eq(step.recipeId, row.id)).orderBy(asc(step.position)),
  ]);

  return {
    ...toCard(row),
    prepMinutes: row.prepMinutes,
    cookMinutes: row.cookMinutes,
    servings: row.servings,
    ingredients: ingredients.map(({ id, quantity, unit, name, note }) => ({ id, quantity, unit, name, note })),
    steps: steps.map(({ id, body, imageUrl, timerMinutes }) => ({ id, body, imageUrl, timerMinutes })),
    isOwner,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function getRecipeBySlug(slug: string, viewerId: string | null) {
  return loadDetail(eq(recipe.slug, slug), viewerId);
}

export function getRecipeById(id: string, viewerId: string | null) {
  return loadDetail(eq(recipe.id, id), viewerId);
}

/* -------------------------------------------------------------- Mutations */

function validateImages(input: RecipeInput, userId: string) {
  assertOwnImage(input.coverUrl, userId);
  for (const s of input.steps) assertOwnImage(s.imageUrl, userId);
}

function values(input: RecipeInput) {
  return {
    title: input.title,
    summary: input.summary ?? null,
    coverUrl: input.coverUrl ?? null,
    prepMinutes: input.prepMinutes ?? null,
    cookMinutes: input.cookMinutes ?? null,
    servings: input.servings,
    difficulty: input.difficulty,
    cuisine: input.cuisine ?? null,
    tags: input.tags,
    status: input.status,
  };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function writeChildren(tx: Tx, recipeId: string, input: RecipeInput) {
  await tx.delete(ingredient).where(eq(ingredient.recipeId, recipeId));
  await tx.delete(step).where(eq(step.recipeId, recipeId));
  if (input.ingredients.length) {
    await tx.insert(ingredient).values(
      input.ingredients.map((i, position) => ({
        recipeId,
        position,
        quantity: i.quantity ?? null,
        unit: i.unit ?? null,
        name: i.name,
        note: i.note ?? null,
      })),
    );
  }
  if (input.steps.length) {
    await tx.insert(step).values(
      input.steps.map((s, position) => ({
        recipeId,
        position,
        body: s.body,
        imageUrl: s.imageUrl ?? null,
        timerMinutes: s.timerMinutes ?? null,
      })),
    );
  }
}

export async function createRecipe(authorId: string, input: RecipeInput, opts: { trustImages?: boolean } = {}) {
  if (!opts.trustImages) validateImages(input, authorId);
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(recipe)
      .values({
        ...values(input),
        authorId,
        slug: slugify(input.title),
        publishedAt: input.status === "published" ? new Date() : null,
      })
      .returning({ id: recipe.id, slug: recipe.slug });
    await writeChildren(tx, created.id, input);
    return created;
  });
}

async function ownedRecipe(id: string, userId: string) {
  const existing = await db.query.recipe.findFirst({
    where: eq(recipe.id, id),
    columns: { id: true, authorId: true, publishedAt: true, slug: true },
  });
  if (!existing) throw notFound("Recipe");
  if (existing.authorId !== userId) throw forbidden();
  return existing;
}

export async function updateRecipe(id: string, userId: string, input: RecipeInput) {
  const existing = await ownedRecipe(id, userId);
  validateImages(input, userId);
  await db.transaction(async (tx) => {
    await tx
      .update(recipe)
      .set({
        ...values(input),
        publishedAt: input.status === "published" ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      })
      .where(eq(recipe.id, id));
    await writeChildren(tx, id, input);
  });
  return { id, slug: existing.slug };
}

export async function deleteRecipe(id: string, userId: string) {
  await ownedRecipe(id, userId);
  await db.delete(recipe).where(eq(recipe.id, id));
}

async function visibleRecipe(id: string, viewerId: string) {
  const found = await getRecipeById(id, viewerId);
  if (!found || found.status !== "published") throw notFound("Recipe");
  return found;
}

export async function setLike(recipeId: string, viewerId: string, liked: boolean) {
  const target = await visibleRecipe(recipeId, viewerId);
  await db.transaction(async (tx) => {
    if (liked) {
      const inserted = await tx
        .insert(like)
        .values({ userId: viewerId, recipeId })
        .onConflictDoNothing()
        .returning({ r: like.recipeId });
      if (inserted.length) {
        await tx.update(recipe).set({ likeCount: sql`${recipe.likeCount} + 1` }).where(eq(recipe.id, recipeId));
        if (target.author.id !== viewerId) {
          await tx
            .insert(notification)
            .values({
              userId: target.author.id,
              actorId: viewerId,
              type: "like",
              recipeId,
              dedupeKey: `like:${viewerId}:${recipeId}`,
            })
            .onConflictDoNothing();
        }
      }
    } else {
      const removed = await tx
        .delete(like)
        .where(and(eq(like.userId, viewerId), eq(like.recipeId, recipeId)))
        .returning({ r: like.recipeId });
      if (removed.length) {
        await tx
          .update(recipe)
          .set({ likeCount: sql`greatest(${recipe.likeCount} - 1, 0)` })
          .where(eq(recipe.id, recipeId));
      }
    }
  });
  const [counts] = await db.select({ likeCount: recipe.likeCount }).from(recipe).where(eq(recipe.id, recipeId));
  return { liked, likeCount: counts.likeCount };
}

export async function setSave(recipeId: string, viewerId: string, saved: boolean) {
  await visibleRecipe(recipeId, viewerId);
  await db.transaction(async (tx) => {
    if (saved) {
      const inserted = await tx
        .insert(save)
        .values({ userId: viewerId, recipeId })
        .onConflictDoNothing()
        .returning({ r: save.recipeId });
      if (inserted.length)
        await tx.update(recipe).set({ saveCount: sql`${recipe.saveCount} + 1` }).where(eq(recipe.id, recipeId));
    } else {
      const removed = await tx
        .delete(save)
        .where(and(eq(save.userId, viewerId), eq(save.recipeId, recipeId)))
        .returning({ r: save.recipeId });
      if (removed.length)
        await tx
          .update(recipe)
          .set({ saveCount: sql`greatest(${recipe.saveCount} - 1, 0)` })
          .where(eq(recipe.id, recipeId));
    }
  });
  const [counts] = await db.select({ saveCount: recipe.saveCount }).from(recipe).where(eq(recipe.id, recipeId));
  return { saved, saveCount: counts.saveCount };
}

export async function recipesByIds(ids: string[], viewerId: string | null) {
  if (!ids.length) return [];
  const rows = await db
    .select(cardSelect(viewerId))
    .from(recipe)
    .innerJoin(user, eq(user.id, recipe.authorId))
    .where(and(inArray(recipe.id, ids), PUBLISHED));
  return rows.map(toCard);
}
