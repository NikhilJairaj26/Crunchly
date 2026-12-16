import "server-only";
import { and, count, desc, eq, exists, ilike, isNull, lt, ne, not, or, sql } from "drizzle-orm";

import { db, rows } from "@/lib/db";
import { answer, block, cookLog, follow, notification, question, recipe, report, user } from "@/lib/db/schema";
import { badRequest, notFound } from "@/lib/api/errors";
import type { Kitchen, Page, Profile, UserSummary } from "@/lib/types";
import { assertInConversation } from "./messages";
import { assertOwnImage, blockedBetween, decodeCursor, encodeCursor } from "./shared";

const summaryColumns = { id: user.id, username: user.username, name: user.name, image: user.image };

function toSummary(r: { id: string; username: string | null; name: string; image: string | null }): UserSummary {
  return { id: r.id, username: r.username ?? "", name: r.name, image: r.image };
}

export async function findUserByUsername(username: string) {
  return db.query.user.findFirst({ where: eq(user.username, username.toLowerCase()) });
}

export async function getProfile(username: string, viewerId: string | null): Promise<Profile | null> {
  const u = await findUserByUsername(username);
  if (!u) return null;

  const isMe = viewerId === u.id;
  const weekAgo = new Date(Date.now() - 6 * 24 * 3600 * 1000);
  weekAgo.setUTCHours(0, 0, 0, 0);
  const [[recipes], [followers], [following], relation, [made], [helped], days] = await Promise.all([
    db
      .select({ n: count() })
      .from(recipe)
      .where(and(eq(recipe.authorId, u.id), eq(recipe.status, "published"))),
    db.select({ n: count() }).from(follow).where(eq(follow.followingId, u.id)),
    db.select({ n: count() }).from(follow).where(eq(follow.followerId, u.id)),
    viewerId && !isMe
      ? rows<{ is_following: boolean; follows_me: boolean; i_blocked: boolean; blocked_me: boolean }>(sql`
          select
            exists(select 1 from ${follow} where follower_id = ${viewerId} and following_id = ${u.id}) as is_following,
            exists(select 1 from ${follow} where follower_id = ${u.id} and following_id = ${viewerId}) as follows_me,
            exists(select 1 from ${block} where blocker_id = ${viewerId} and blocked_id = ${u.id}) as i_blocked,
            exists(select 1 from ${block} where blocker_id = ${u.id} and blocked_id = ${viewerId}) as blocked_me`)
      : Promise.resolve([]),
    db.select({ n: count() }).from(cookLog).where(eq(cookLog.userId, u.id)),
    db
      .select({ n: count() })
      .from(question)
      .innerJoin(answer, eq(answer.id, question.solvedAnswerId))
      .where(and(eq(answer.authorId, u.id), ne(question.authorId, u.id), isNull(answer.deletedAt), isNull(question.deletedAt))),
    rows<{ day: string }>(sql`
      select distinct to_char(${cookLog.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day
      from ${cookLog} where ${cookLog.userId} = ${u.id} and ${cookLog.createdAt} >= ${weekAgo.toISOString()}`),
  ]);

  const rel = relation[0];
  // Someone who blocked you simply doesn't exist from your point of view.
  if (rel?.blocked_me) return null;

  return {
    ...toSummary(u),
    bio: u.bio,
    location: u.location,
    website: u.website,
    joinedAt: u.createdAt.toISOString(),
    recipeCount: recipes.n,
    followerCount: followers.n,
    followingCount: following.n,
    isMe,
    isFollowing: Boolean(rel?.is_following),
    followsMe: Boolean(rel?.follows_me),
    isBlocked: Boolean(rel?.i_blocked),
    madeCount: made.n,
    helpedCount: helped.n,
    cookedDays: days.map((d) => d.day).sort(),
    kitchenGear: u.kitchenGear,
  };
}

export async function getKitchen(userId: string): Promise<Kitchen> {
  const u = await db.query.user.findFirst({ where: eq(user.id, userId), columns: { kitchenGear: true, diet: true, onboardedAt: true } });
  return { gear: u?.kitchenGear ?? [], diet: u?.diet ?? "any", onboarded: Boolean(u?.onboardedAt) };
}

export async function updateKitchen(userId: string, input: { gear: string[]; diet: string; onboarded?: boolean }) {
  await db
    .update(user)
    .set({ kitchenGear: input.gear, diet: input.diet, ...(input.onboarded ? { onboardedAt: new Date() } : {}) })
    .where(eq(user.id, userId));
  return getKitchen(userId);
}

export async function finishOnboarding(userId: string) {
  await db.update(user).set({ onboardedAt: new Date() }).where(eq(user.id, userId));
}

async function requireTarget(username: string, viewerId: string) {
  const target = await findUserByUsername(username);
  if (!target) throw notFound("User");
  if (target.id === viewerId) throw badRequest("You can't do that to yourself.");
  return target;
}

export async function setFollow(username: string, viewerId: string, following: boolean) {
  const target = await requireTarget(username, viewerId);
  if (following) {
    const [b] = await rows<{ b: boolean }>(sql`select ${blockedBetween(viewerId, target.id)} as b`);
    if (b?.b) throw notFound("User");
    const inserted = await db
      .insert(follow)
      .values({ followerId: viewerId, followingId: target.id })
      .onConflictDoNothing()
      .returning({ id: follow.followingId });
    if (inserted.length) {
      await db
        .insert(notification)
        .values({ userId: target.id, actorId: viewerId, type: "follow", dedupeKey: `follow:${viewerId}:${target.id}` })
        .onConflictDoNothing();
    }
  } else {
    await db.delete(follow).where(and(eq(follow.followerId, viewerId), eq(follow.followingId, target.id)));
  }
  const [{ n }] = await db.select({ n: count() }).from(follow).where(eq(follow.followingId, target.id));
  return { following, followerCount: n };
}

export async function setBlock(username: string, viewerId: string, blocked: boolean) {
  const target = await requireTarget(username, viewerId);
  if (blocked) {
    await db.transaction(async (tx) => {
      await tx.insert(block).values({ blockerId: viewerId, blockedId: target.id }).onConflictDoNothing();
      await tx
        .delete(follow)
        .where(
          or(
            and(eq(follow.followerId, viewerId), eq(follow.followingId, target.id)),
            and(eq(follow.followerId, target.id), eq(follow.followingId, viewerId)),
          ),
        );
    });
  } else {
    await db.delete(block).where(and(eq(block.blockerId, viewerId), eq(block.blockedId, target.id)));
  }
  return { blocked };
}

export async function listConnections(opts: {
  username: string;
  kind: "followers" | "following";
  viewerId: string | null;
  cursor?: string;
  limit: number;
}): Promise<Page<UserSummary & { isFollowing: boolean }>> {
  const target = await findUserByUsername(opts.username);
  if (!target) throw notFound("User");
  const c = decodeCursor(opts.cursor);
  const otherId = opts.kind === "followers" ? follow.followerId : follow.followingId;
  const selfColumn = opts.kind === "followers" ? follow.followingId : follow.followerId;

  const rows = await db
    .select({
      ...summaryColumns,
      followedAt: follow.createdAt,
      isFollowing: opts.viewerId
        ? exists(
            db
              .select({ one: sql`1` })
              .from(sql`${follow} as f2`)
              .where(sql`f2.follower_id = ${opts.viewerId} and f2.following_id = ${user.id}`),
          )
        : sql<boolean>`false`,
    })
    .from(follow)
    .innerJoin(user, eq(user.id, otherId))
    .where(
      and(
        eq(selfColumn, target.id),
        not(blockedBetween(opts.viewerId, user.id)),
        c ? or(lt(follow.createdAt, c.date), and(eq(follow.createdAt, c.date), lt(user.id, c.id))) : undefined,
      ),
    )
    .orderBy(desc(follow.createdAt), desc(user.id))
    .limit(opts.limit + 1);

  const hasMore = rows.length > opts.limit;
  const items = rows.slice(0, opts.limit);
  const last = items.at(-1);
  return {
    items: items.map((r) => ({ ...toSummary(r), isFollowing: Boolean(r.isFollowing) })),
    nextCursor: hasMore && last ? encodeCursor(last.followedAt, last.id) : null,
  };
}

export async function searchUsers(q: string, viewerId: string | null, limit = 8) {
  const term = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
  const rows = await db
    .select(summaryColumns)
    .from(user)
    .where(and(or(ilike(user.username, term), ilike(user.name, term)), not(blockedBetween(viewerId, user.id))))
    .limit(limit);
  return rows.map(toSummary);
}

export async function suggestedCooks(viewerId: string | null, limit = 5) {
  const rows = await db
    .select({ ...summaryColumns, recipes: count(recipe.id) })
    .from(user)
    .innerJoin(recipe, and(eq(recipe.authorId, user.id), eq(recipe.status, "published")))
    .where(
      and(
        viewerId ? not(eq(user.id, viewerId)) : undefined,
        viewerId
          ? not(
              exists(
                db
                  .select({ one: sql`1` })
                  .from(follow)
                  .where(and(eq(follow.followerId, viewerId), eq(follow.followingId, user.id))),
              ),
            )
          : undefined,
        not(blockedBetween(viewerId, user.id)),
      ),
    )
    .groupBy(user.id)
    .orderBy(desc(count(recipe.id)))
    .limit(limit);
  return rows.map(toSummary);
}

export async function updateProfile(
  userId: string,
  input: { name: string; bio?: string | null; location?: string | null; website?: string | null; image?: string | null },
) {
  if (input.image !== undefined) assertOwnImage(input.image, userId);
  await db
    .update(user)
    .set({
      name: input.name,
      bio: input.bio ?? null,
      location: input.location ?? null,
      website: input.website ?? null,
      ...(input.image !== undefined ? { image: input.image } : {}),
    })
    .where(eq(user.id, userId));
}

export async function createReport(
  reporterId: string,
  input: { targetType: "recipe" | "comment" | "user" | "question" | "answer" | "conversation"; targetId: string; reason: string },
) {
  if (input.targetType === "conversation") await assertInConversation(reporterId, input.targetId);
  await db.insert(report).values({ reporterId, ...input });
}

export async function blockedUsers(viewerId: string) {
  const rows = await db
    .select(summaryColumns)
    .from(block)
    .innerJoin(user, eq(user.id, block.blockedId))
    .where(eq(block.blockerId, viewerId))
    .orderBy(desc(block.createdAt));
  return rows.map(toSummary);
}
