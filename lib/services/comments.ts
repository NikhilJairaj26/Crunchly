import "server-only";
import { and, asc, eq, isNull, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { comment, cookLog, notification, recipe, user } from "@/lib/db/schema";
import { badRequest, forbidden, notFound } from "@/lib/api/errors";
import type { Comment } from "@/lib/types";
import { getRecipeById } from "./recipes";

type Row = {
  id: string;
  body: string;
  createdAt: Date;
  deletedAt: Date | null;
  parentId: string | null;
  cookLogId: string | null;
  photoUrl: string | null;
  authorId: string;
  authorUsername: string | null;
  authorName: string;
  authorImage: string | null;
};

const MAX_COMMENTS = 500;

export async function listComments(recipeId: string, viewerId: string | null): Promise<Comment[]> {
  const target = await getRecipeById(recipeId, viewerId);
  if (!target) throw notFound("Recipe");

  const rows: Row[] = await db
    .select({
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt,
      deletedAt: comment.deletedAt,
      parentId: comment.parentId,
      cookLogId: comment.cookLogId,
      photoUrl: cookLog.photoUrl,
      authorId: user.id,
      authorUsername: user.username,
      authorName: user.name,
      authorImage: user.image,
    })
    .from(comment)
    .innerJoin(user, eq(user.id, comment.authorId))
    .leftJoin(cookLog, eq(cookLog.id, comment.cookLogId))
    .where(eq(comment.recipeId, recipeId))
    .orderBy(asc(comment.createdAt))
    .limit(MAX_COMMENTS);

  const toComment = (r: Row): Comment => ({
    id: r.id,
    body: r.deletedAt ? "" : r.body,
    deleted: Boolean(r.deletedAt),
    createdAt: r.createdAt.toISOString(),
    parentId: r.parentId,
    made: !r.deletedAt && Boolean(r.cookLogId),
    photoUrl: r.deletedAt ? null : r.photoUrl,
    author: { id: r.authorId, username: r.authorUsername ?? "", name: r.authorName, image: r.authorImage },
    canDelete: !r.deletedAt && !!viewerId && (viewerId === r.authorId || viewerId === target.author.id),
    replies: [],
  });

  const top: Comment[] = [];
  const byId = new Map<string, Comment>();
  for (const r of rows) {
    const c = toComment(r);
    byId.set(c.id, c);
    if (!r.parentId) top.push(c);
  }
  for (const r of rows) {
    if (r.parentId) byId.get(r.parentId)?.replies.push(byId.get(r.id)!);
  }
  // Hide deleted threads that have no remaining replies.
  return top.filter((c) => !c.deleted || c.replies.length > 0).reverse();
}

export async function addComment(
  recipeId: string,
  viewerId: string,
  input: { body: string; parentId?: string | null },
) {
  const target = await getRecipeById(recipeId, viewerId);
  if (!target || target.status !== "published") throw notFound("Recipe");

  let parentAuthorId: string | null = null;
  if (input.parentId) {
    const parent = await db.query.comment.findFirst({
      where: and(eq(comment.id, input.parentId), eq(comment.recipeId, recipeId), isNull(comment.parentId)),
      columns: { authorId: true, deletedAt: true },
    });
    if (!parent || parent.deletedAt) throw badRequest("That comment is no longer available.");
    parentAuthorId = parent.authorId;
  }

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(comment)
      .values({ recipeId, authorId: viewerId, body: input.body, parentId: input.parentId ?? null })
      .returning({ id: comment.id });

    await tx.update(recipe).set({ commentCount: sql`${recipe.commentCount} + 1` }).where(eq(recipe.id, recipeId));

    const notify = new Map<string, "comment" | "reply">();
    if (target.author.id !== viewerId) notify.set(target.author.id, "comment");
    if (parentAuthorId && parentAuthorId !== viewerId) notify.set(parentAuthorId, "reply");
    if (notify.size) {
      await tx.insert(notification).values(
        [...notify].map(([userId, type]) => ({ userId, actorId: viewerId, type, recipeId, commentId: created.id })),
      );
    }
    return created;
  });
}

/**
 * Takes down a note. When it's a "made it" note and its writer removes it, the cook goes too;
 * the recipe's author can only hide the words, not undo someone's cook.
 */
export async function deleteComment(commentId: string, viewerId: string) {
  const found = await db
    .select({ id: comment.id, authorId: comment.authorId, recipeId: comment.recipeId, cookLogId: comment.cookLogId, recipeAuthor: recipe.authorId, deletedAt: comment.deletedAt })
    .from(comment)
    .innerJoin(recipe, eq(recipe.id, comment.recipeId))
    .where(eq(comment.id, commentId))
    .limit(1);
  const c = found[0];
  if (!c || c.deletedAt) throw notFound("Comment");
  if (c.authorId !== viewerId && c.recipeAuthor !== viewerId) throw forbidden();

  await db.transaction(async (tx) => {
    await tx.update(comment).set({ deletedAt: new Date(), body: "" }).where(eq(comment.id, commentId));
    await tx.delete(notification).where(eq(notification.commentId, commentId));
    await tx
      .update(recipe)
      .set({ commentCount: sql`greatest(${recipe.commentCount} - 1, 0)` })
      .where(eq(recipe.id, c.recipeId));
    if (c.cookLogId && c.authorId === viewerId) {
      await tx.delete(cookLog).where(eq(cookLog.id, c.cookLogId));
      await tx
        .update(recipe)
        .set({ madeCount: sql`greatest(${recipe.madeCount} - 1, 0)` })
        .where(eq(recipe.id, c.recipeId));
    }
  });
}
