import "server-only";
import { and, count, desc, eq, inArray, lt, not, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/lib/db";
import { answer, comment, cookLog, notification, question, recipe, user } from "@/lib/db/schema";
import type { NotificationItem, Page } from "@/lib/types";
import { NOTIFICATION_GROUPS, type NotificationGroup } from "@/lib/notifications";
import { blockedBetween, decodeCursor, encodeCursor } from "./shared";

const actor = alias(user, "actor");

export async function listNotifications(opts: {
  viewerId: string;
  group?: NotificationGroup;
  cursor?: string;
  limit: number;
}): Promise<Page<NotificationItem>> {
  const c = decodeCursor(opts.cursor);
  const rows = await db
    .select({
      id: notification.id,
      type: notification.type,
      read: notification.read,
      createdAt: notification.createdAt,
      actorId: actor.id,
      actorUsername: actor.username,
      actorName: actor.name,
      actorImage: actor.image,
      recipeSlug: recipe.slug,
      recipeTitle: recipe.title,
      excerpt: comment.body,
      madeNote: cookLog.note,
      photoUrl: cookLog.photoUrl,
      questionId: question.id,
      questionTitle: question.title,
      answerBody: answer.body,
    })
    .from(notification)
    .innerJoin(actor, eq(actor.id, notification.actorId))
    .leftJoin(recipe, eq(recipe.id, notification.recipeId))
    .leftJoin(comment, eq(comment.id, notification.commentId))
    .leftJoin(cookLog, eq(cookLog.id, notification.cookLogId))
    .leftJoin(question, eq(question.id, notification.questionId))
    .leftJoin(answer, eq(answer.id, notification.answerId))
    .where(
      and(
        eq(notification.userId, opts.viewerId),
        opts.group ? inArray(notification.type, [...NOTIFICATION_GROUPS[opts.group].types]) : undefined,
        not(blockedBetween(opts.viewerId, notification.actorId)),
        c ? or(lt(notification.createdAt, c.date), and(eq(notification.createdAt, c.date), lt(notification.id, c.id))) : undefined,
      ),
    )
    .orderBy(desc(notification.createdAt), desc(notification.id))
    .limit(opts.limit + 1);

  const hasMore = rows.length > opts.limit;
  const items = rows.slice(0, opts.limit);
  const last = items.at(-1);

  return {
    items: items.map((r) => ({
      id: r.id,
      type: r.type,
      read: r.read,
      createdAt: r.createdAt.toISOString(),
      actor: { id: r.actorId, username: r.actorUsername ?? "", name: r.actorName, image: r.actorImage },
      recipe: r.recipeSlug && r.recipeTitle ? { slug: r.recipeSlug, title: r.recipeTitle } : null,
      excerpt: (r.excerpt || r.madeNote || r.answerBody)?.slice(0, 240) ?? null,
      photoUrl: r.photoUrl,
      question: r.questionId && r.questionTitle ? { id: r.questionId, title: r.questionTitle } : null,
    })),
    nextCursor: hasMore && last ? encodeCursor(last.createdAt, last.id) : null,
  };
}

export async function unreadCount(viewerId: string) {
  const [row] = await db
    .select({ n: count() })
    .from(notification)
    .where(and(eq(notification.userId, viewerId), eq(notification.read, false), not(blockedBetween(viewerId, notification.actorId))));
  return row.n;
}

export async function markRead(viewerId: string, ids?: string[]) {
  await db
    .update(notification)
    .set({ read: true })
    .where(
      and(
        eq(notification.userId, viewerId),
        eq(notification.read, false),
        ids?.length ? inArray(notification.id, ids) : undefined,
      ),
    );
}
