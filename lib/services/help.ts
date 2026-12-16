import "server-only";
import { and, desc, eq, isNull, lt, not, or, sql, type SQL } from "drizzle-orm";

import { db, rows } from "@/lib/db";
import { answer, answerVote, notification, question, questionStuck, recipe, user } from "@/lib/db/schema";
import { badRequest, forbidden, notFound } from "@/lib/api/errors";
import type { Answer, GivenAnswer, Page, QuestionDetail, QuestionSummary } from "@/lib/types";
import { assertOwnImage, blockedBetween, decodeCursor, encodeCursor } from "./shared";

const LIVE = isNull(question.deletedAt);

const summaryCols = (viewerId: string | null) => ({
  id: question.id,
  title: question.title,
  body: question.body,
  photoUrl: question.photoUrl,
  tags: question.tags,
  answerCount: question.answerCount,
  solvedAnswerId: question.solvedAnswerId,
  createdAt: question.createdAt,
  lastActivityAt: question.lastActivityAt,
  authorId: user.id,
  authorUsername: user.username,
  authorName: user.name,
  authorImage: user.image,
  recipeSlug: recipe.slug,
  recipeTitle: recipe.title,
  stuckCount: question.stuckCount,
  stuckByMe: viewerId
    ? sql<boolean>`exists(select 1 from ${questionStuck} s where s.question_id = ${question.id} and s.user_id = ${viewerId})`
    : sql<boolean>`false`,
  solutionBody: sql<string | null>`(select left(a.body, 180) from ${answer} a where a.id = ${question.solvedAnswerId} and a.deleted_at is null)`,
  solutionBy: sql<string | null>`(select u.name from ${answer} a join ${user} u on u.id = a.author_id where a.id = ${question.solvedAnswerId})`,
});

type Row = {
  id: string;
  title: string;
  body: string | null;
  photoUrl: string | null;
  tags: string[];
  answerCount: number;
  solvedAnswerId: string | null;
  createdAt: Date;
  lastActivityAt: Date;
  authorId: string;
  authorUsername: string | null;
  authorName: string;
  authorImage: string | null;
  recipeSlug: string | null;
  recipeTitle: string | null;
  stuckCount: number;
  stuckByMe: boolean;
  solutionBody: string | null;
  solutionBy: string | null;
};

function toSummary(r: Row): QuestionSummary {
  return {
    id: r.id,
    title: r.title,
    excerpt: r.body ? r.body.slice(0, 220) : null,
    photoUrl: r.photoUrl,
    tags: r.tags,
    answerCount: r.answerCount,
    stuckCount: r.stuckCount,
    stuckByMe: Boolean(r.stuckByMe),
    solved: Boolean(r.solvedAnswerId),
    solution: r.solutionBody && r.solutionBy ? { body: r.solutionBody, by: r.solutionBy } : null,
    author: { id: r.authorId, username: r.authorUsername ?? "", name: r.authorName, image: r.authorImage },
    recipe: r.recipeSlug && r.recipeTitle ? { slug: r.recipeSlug, title: r.recipeTitle } : null,
    createdAt: r.createdAt.toISOString(),
    lastActivityAt: r.lastActivityAt.toISOString(),
  };
}

export type HelpFilter = "recent" | "unanswered" | "solved";

/** The board: newest activity first, optionally only unanswered or solved, by tag or for one recipe. */
export async function listQuestions(opts: {
  viewerId: string | null;
  filter?: HelpFilter;
  tag?: string;
  recipeId?: string;
  authorId?: string;
  q?: string;
  cursor?: string;
  limit: number;
}): Promise<Page<QuestionSummary>> {
  const c = decodeCursor(opts.cursor);
  const where: (SQL | undefined)[] = [
    LIVE,
    not(blockedBetween(opts.viewerId, question.authorId)),
    c ? or(lt(question.lastActivityAt, c.date), and(eq(question.lastActivityAt, c.date), lt(question.id, c.id))) : undefined,
  ];
  if (opts.filter === "unanswered") where.push(eq(question.answerCount, 0));
  if (opts.filter === "solved") where.push(sql`${question.solvedAnswerId} is not null`);
  if (opts.tag) where.push(sql`${opts.tag} = any(${question.tags})`);
  if (opts.recipeId) where.push(eq(question.recipeId, opts.recipeId));
  if (opts.authorId) where.push(eq(question.authorId, opts.authorId));
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    where.push(or(sql`${question.title} ilike ${like}`, sql`${question.body} ilike ${like}`));
  }

  const rows = (await db
    .select(summaryCols(opts.viewerId))
    .from(question)
    .innerJoin(user, eq(user.id, question.authorId))
    .leftJoin(recipe, eq(recipe.id, question.recipeId))
    .where(and(...where))
    .orderBy(desc(question.lastActivityAt), desc(question.id))
    .limit(opts.limit + 1)) as Row[];

  const items = rows.slice(0, opts.limit);
  const last = items.at(-1);
  return {
    items: items.map(toSummary),
    nextCursor: rows.length > opts.limit && last ? encodeCursor(last.lastActivityAt, last.id) : null,
  };
}

/** What one cook has answered, newest first, for their profile. */
export async function answersBy(userId: string, viewerId: string | null, limit = 20): Promise<GivenAnswer[]> {
  const rows = await db
    .select({
      id: answer.id,
      body: answer.body,
      helpfulCount: answer.helpfulCount,
      isSolution: sql<boolean>`coalesce(${question.solvedAnswerId} = ${answer.id}, false)`,
      createdAt: answer.createdAt,
      questionId: question.id,
      title: question.title,
      askedBy: user.name,
    })
    .from(answer)
    .innerJoin(question, eq(question.id, answer.questionId))
    .innerJoin(user, eq(user.id, question.authorId))
    .where(and(eq(answer.authorId, userId), isNull(answer.deletedAt), LIVE, not(blockedBetween(viewerId, question.authorId))))
    .orderBy(desc(answer.createdAt))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    body: r.body,
    helpfulCount: r.helpfulCount,
    isSolution: r.isSolution,
    createdAt: r.createdAt.toISOString(),
    question: { id: r.questionId, title: r.title, askedBy: r.askedBy },
  }));
}

export async function getQuestion(id: string, viewerId: string | null): Promise<QuestionDetail | null> {
  const [row] = (await db
    .select(summaryCols(viewerId))
    .from(question)
    .innerJoin(user, eq(user.id, question.authorId))
    .leftJoin(recipe, eq(recipe.id, question.recipeId))
    .where(and(eq(question.id, id), LIVE, not(blockedBetween(viewerId, question.authorId))))
    .limit(1)) as Row[];
  if (!row) return null;

  const answers = await db
    .select({
      id: answer.id,
      body: answer.body,
      photoUrl: answer.photoUrl,
      helpfulCount: answer.helpfulCount,
      createdAt: answer.createdAt,
      authorId: user.id,
      authorUsername: user.username,
      authorName: user.name,
      authorImage: user.image,
      helpedByMe: viewerId
        ? sql<boolean>`exists(select 1 from ${answerVote} v where v.answer_id = ${answer.id} and v.user_id = ${viewerId})`
        : sql<boolean>`false`,
    })
    .from(answer)
    .innerJoin(user, eq(user.id, answer.authorId))
    .where(and(eq(answer.questionId, id), isNull(answer.deletedAt), not(blockedBetween(viewerId, answer.authorId))))
    .orderBy(desc(answer.helpfulCount), answer.createdAt);

  const list: Answer[] = answers.map((a) => ({
    id: a.id,
    body: a.body,
    photoUrl: a.photoUrl,
    helpfulCount: a.helpfulCount,
    helpedByMe: Boolean(a.helpedByMe),
    isSolution: a.id === row.solvedAnswerId,
    canDelete: viewerId === a.authorId,
    author: { id: a.authorId, username: a.authorUsername ?? "", name: a.authorName, image: a.authorImage },
    createdAt: a.createdAt.toISOString(),
  }));
  // What worked goes first, then most helpful.
  list.sort((a, b) => Number(b.isSolution) - Number(a.isSolution));

  return { ...toSummary(row), body: row.body, answers: list, isMine: viewerId === row.authorId };
}

export async function askQuestion(
  userId: string,
  input: { title: string; body?: string | null; photoUrl?: string | null; recipeId?: string | null; tags: string[] },
) {
  assertOwnImage(input.photoUrl, userId);
  if (input.recipeId) {
    const r = await db.query.recipe.findFirst({ where: and(eq(recipe.id, input.recipeId), eq(recipe.status, "published")), columns: { id: true } });
    if (!r) throw badRequest("That recipe isn't available.");
  }
  const [created] = await db
    .insert(question)
    .values({
      authorId: userId,
      title: input.title,
      body: input.body ?? null,
      photoUrl: input.photoUrl ?? null,
      recipeId: input.recipeId ?? null,
      tags: input.tags,
    })
    .returning({ id: question.id });
  return created;
}

async function liveQuestion(id: string, viewerId: string) {
  const q = await getQuestion(id, viewerId);
  if (!q) throw notFound("Question");
  return q;
}

export async function answerQuestion(userId: string, questionId: string, input: { body: string; photoUrl?: string | null }) {
  const q = await liveQuestion(questionId, userId);
  assertOwnImage(input.photoUrl, userId);
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(answer)
      .values({ questionId, authorId: userId, body: input.body, photoUrl: input.photoUrl ?? null })
      .returning({ id: answer.id });
    await tx
      .update(question)
      .set({ answerCount: sql`${question.answerCount} + 1`, lastActivityAt: new Date() })
      .where(eq(question.id, questionId));
    if (q.author.id !== userId) {
      await tx.insert(notification).values({ userId: q.author.id, actorId: userId, type: "answer", questionId, answerId: created.id });
    }
    return created;
  });
}

/** "This helped". Idempotent; you can't vote for your own answer. */
export async function setHelpful(userId: string, answerId: string, on: boolean) {
  const a = await db.query.answer.findFirst({ where: and(eq(answer.id, answerId), isNull(answer.deletedAt)) });
  if (!a) throw notFound("Answer");
  if (a.authorId === userId) throw badRequest("You can't mark your own answer as helpful.");
  await liveQuestion(a.questionId, userId);
  await db.transaction(async (tx) => {
    const changed = on
      ? await tx.insert(answerVote).values({ userId, answerId }).onConflictDoNothing().returning({ a: answerVote.answerId })
      : await tx.delete(answerVote).where(and(eq(answerVote.userId, userId), eq(answerVote.answerId, answerId))).returning({ a: answerVote.answerId });
    if (changed.length) {
      await tx
        .update(answer)
        .set({ helpfulCount: on ? sql`${answer.helpfulCount} + 1` : sql`greatest(${answer.helpfulCount} - 1, 0)` })
        .where(eq(answer.id, answerId));
    }
  });
  const [after] = await db.select({ n: answer.helpfulCount }).from(answer).where(eq(answer.id, answerId));
  return { helped: on, helpfulCount: after.n };
}

/** "Stuck on this too". Idempotent; asking already counts for the person who asked. */
export async function setStuck(userId: string, questionId: string, on: boolean) {
  const q = await liveQuestion(questionId, userId);
  if (q.isMine) throw badRequest("You asked this one, so we know.");
  return db.transaction(async (tx) => {
    const changed = on
      ? await tx.insert(questionStuck).values({ userId, questionId }).onConflictDoNothing().returning({ q: questionStuck.questionId })
      : await tx.delete(questionStuck).where(and(eq(questionStuck.userId, userId), eq(questionStuck.questionId, questionId))).returning({ q: questionStuck.questionId });
    const [after] = await tx
      .update(question)
      .set({ stuckCount: sql`greatest(${question.stuckCount} + ${changed.length ? (on ? 1 : -1) : 0}, 0)` })
      .where(eq(question.id, questionId))
      .returning({ n: question.stuckCount });
    return { stuck: on, stuckCount: after.n };
  });
}

/** The asker says which answer worked (or clears it). */
export async function markSolved(userId: string, questionId: string, answerId: string | null) {
  const q = await liveQuestion(questionId, userId);
  if (!q.isMine) throw forbidden();
  if (answerId && !q.answers.some((a) => a.id === answerId)) throw notFound("Answer");
  await db.update(question).set({ solvedAnswerId: answerId }).where(eq(question.id, questionId));
  const solver = q.answers.find((a) => a.id === answerId);
  if (solver && solver.author.id !== userId) {
    await db
      .insert(notification)
      .values({ userId: solver.author.id, actorId: userId, type: "solved", questionId, answerId, dedupeKey: `solved:${answerId}` })
      .onConflictDoNothing();
  }
}

export async function deleteQuestion(userId: string, id: string) {
  const q = await db.query.question.findFirst({ where: eq(question.id, id) });
  if (!q || q.deletedAt) throw notFound("Question");
  if (q.authorId !== userId) throw forbidden();
  await db.update(question).set({ deletedAt: new Date() }).where(eq(question.id, id));
}

export async function deleteAnswer(userId: string, id: string) {
  const a = await db.query.answer.findFirst({ where: eq(answer.id, id) });
  if (!a || a.deletedAt) throw notFound("Answer");
  if (a.authorId !== userId) throw forbidden();
  await db.transaction(async (tx) => {
    await tx.update(answer).set({ deletedAt: new Date() }).where(eq(answer.id, id));
    await tx
      .update(question)
      .set({
        answerCount: sql`greatest(${question.answerCount} - 1, 0)`,
        solvedAnswerId: sql`case when ${question.solvedAnswerId} = ${id} then null else ${question.solvedAnswerId} end`,
      })
      .where(eq(question.id, a.questionId));
  });
}

/** Tags people actually ask about, most used first. */
export async function helpTags(limit = 10): Promise<string[]> {
  const list = await rows<{ tag: string }>(sql`
    select tag from (select unnest(${question.tags}) as tag from ${question} where ${question.deletedAt} is null) t
    group by tag order by count(*) desc, tag limit ${limit}`);
  return list.map((r) => r.tag);
}
