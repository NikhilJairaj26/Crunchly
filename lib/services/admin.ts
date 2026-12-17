import "server-only";
import { and, desc, eq, getTableName, ilike, is, inArray, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";

import { badRequest, notFound } from "@/lib/api/errors";
import { db, rows } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { answer, auditLog, comment, conversation, conversationMember, message, question, recipe, report, session, user } from "@/lib/db/schema";
import type { AdminAction, AdminItem, AdminStats, AdminTarget, AdminUser, AuditEntry, ReportCard } from "@/lib/admin-types";

// Callers check the role first (adminRoute and requireAdmin). Nothing here is reachable without it.

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function isAdmin(userId: string) {
  const u = await db.query.user.findFirst({ where: eq(user.id, userId), columns: { role: true, bannedAt: true } });
  return u?.role === "admin" && !u.bannedAt;
}

export async function audit(tx: Tx | typeof db, adminId: string, entry: { action: string; targetType?: string; targetId?: string; detail?: string }) {
  await tx.insert(auditLog).values({ adminId, ...entry });
}

/* ---------- dashboard ---------- */

const MEASURES = [
  ["signups", "Sign-ups", user],
  ["recipes", "Recipes", recipe],
  ["notes", "Notes", comment],
  ["questions", "Questions", question],
  ["answers", "Answers", answer],
  ["messages", "Messages", message],
] as const;

export async function stats(): Promise<AdminStats[]> {
  return Promise.all(
    MEASURES.map(async ([key, label, table]) => {
      const days = await rows<{ day: string; n: number }>(sql`
        select to_char(d, 'YYYY-MM-DD') as day, count(t.created_at)::int as n
        from generate_series((now() at time zone 'Asia/Kolkata')::date - 29, (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d
        left join ${table} t on (t.created_at at time zone 'Asia/Kolkata')::date = d::date
        group by d order by d`);
      const series = days.map((d) => ({ day: d.day, n: Number(d.n) }));
      const sum = (list: typeof series) => list.reduce((a, d) => a + d.n, 0);
      return { key, label, week: sum(series.slice(-7)), month: sum(series), days: series };
    }),
  );
}

export async function auditEntries(limit = 20): Promise<AuditEntry[]> {
  const list = await db
    .select({ id: auditLog.id, action: auditLog.action, targetType: auditLog.targetType, detail: auditLog.detail, createdAt: auditLog.createdAt, by: user.name })
    .from(auditLog)
    .leftJoin(user, eq(user.id, auditLog.adminId))
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);
  return list.map((a) => ({ ...a, by: a.by ?? (a.action === "make_admin" ? "Someone" : "Someone who left"), createdAt: a.createdAt.toISOString() }));
}

/* ---------- what an item looks like to an admin ---------- */

const author = { authorId: user.id, authorName: user.name, authorUsername: user.username };
const owner = (r: { authorId: string; authorName: string; authorUsername: string | null }) => ({ id: r.authorId, name: r.authorName, username: r.authorUsername ?? "" });

type Find = { ids?: string[]; q?: string; authorId?: string; hiddenOnly?: boolean; limit?: number };
const like = (q: string) => `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;

/** Recipes, notes, questions or answers, hidden ones included, deleted ones not. */
export async function findContent(type: AdminItem["type"], f: Find): Promise<AdminItem[]> {
  if (f.ids && !f.ids.length) return [];
  const limit = f.limit ?? 50;
  if (type === "recipe") {
    const list = await db
      .select({ ...author, id: recipe.id, title: recipe.title, body: recipe.summary, slug: recipe.slug, status: recipe.status, featuredAt: recipe.featuredAt, createdAt: recipe.createdAt })
      .from(recipe)
      .innerJoin(user, eq(user.id, recipe.authorId))
      .where(
        and(
          sql`${recipe.status} <> 'draft'`,
          f.ids ? inArray(recipe.id, f.ids) : undefined,
          f.q ? or(ilike(recipe.title, like(f.q)), ilike(user.username, like(f.q))) : undefined,
          f.authorId ? eq(recipe.authorId, f.authorId) : undefined,
          f.hiddenOnly ? eq(recipe.status, "hidden") : undefined,
        ),
      )
      .orderBy(desc(recipe.createdAt))
      .limit(limit);
    return list.map((r) => ({ type, id: r.id, title: r.title, body: r.body, href: `/r/${r.slug}`, hidden: r.status === "hidden", featured: Boolean(r.featuredAt), author: owner(r), createdAt: r.createdAt.toISOString() }));
  }
  if (type === "question") {
    const list = await db
      .select({ ...author, id: question.id, title: question.title, body: question.body, hiddenAt: question.hiddenAt, createdAt: question.createdAt })
      .from(question)
      .innerJoin(user, eq(user.id, question.authorId))
      .where(
        and(
          or(isNull(question.deletedAt), isNotNull(question.hiddenAt)),
          f.ids ? inArray(question.id, f.ids) : undefined,
          f.q ? or(ilike(question.title, like(f.q)), ilike(question.body, like(f.q)), ilike(user.username, like(f.q))) : undefined,
          f.authorId ? eq(question.authorId, f.authorId) : undefined,
          f.hiddenOnly ? isNotNull(question.hiddenAt) : undefined,
        ),
      )
      .orderBy(desc(question.createdAt))
      .limit(limit);
    return list.map((r) => ({ type, id: r.id, title: r.title, body: r.body, href: `/help/${r.id}`, hidden: Boolean(r.hiddenAt), featured: false, author: owner(r), createdAt: r.createdAt.toISOString() }));
  }
  if (type === "answer") {
    const list = await db
      .select({ ...author, id: answer.id, body: answer.body, about: question.title, questionId: question.id, hiddenAt: answer.hiddenAt, createdAt: answer.createdAt })
      .from(answer)
      .innerJoin(user, eq(user.id, answer.authorId))
      .innerJoin(question, eq(question.id, answer.questionId))
      .where(
        and(
          or(isNull(answer.deletedAt), isNotNull(answer.hiddenAt)),
          f.ids ? inArray(answer.id, f.ids) : undefined,
          f.q ? or(ilike(answer.body, like(f.q)), ilike(user.username, like(f.q))) : undefined,
          f.authorId ? eq(answer.authorId, f.authorId) : undefined,
          f.hiddenOnly ? isNotNull(answer.hiddenAt) : undefined,
        ),
      )
      .orderBy(desc(answer.createdAt))
      .limit(limit);
    return list.map((r) => ({ type, id: r.id, title: `Answer to “${r.about}”`, body: r.body, href: `/help/${r.questionId}`, hidden: Boolean(r.hiddenAt), featured: false, author: owner(r), createdAt: r.createdAt.toISOString() }));
  }
  const list = await db
    .select({ ...author, id: comment.id, body: comment.body, about: recipe.title, slug: recipe.slug, hiddenAt: comment.hiddenAt, createdAt: comment.createdAt })
    .from(comment)
    .innerJoin(user, eq(user.id, comment.authorId))
    .innerJoin(recipe, eq(recipe.id, comment.recipeId))
    .where(
      and(
        or(isNull(comment.deletedAt), isNotNull(comment.hiddenAt)),
        f.ids ? inArray(comment.id, f.ids) : undefined,
        f.q ? or(ilike(comment.body, like(f.q)), ilike(user.username, like(f.q))) : undefined,
        f.authorId ? eq(comment.authorId, f.authorId) : undefined,
        f.hiddenOnly ? isNotNull(comment.hiddenAt) : undefined,
      ),
    )
    .orderBy(desc(comment.createdAt))
    .limit(limit);
  return list.map((r) => ({ type: "comment", id: r.id, title: `Note on ${r.about}`, body: r.body, href: `/r/${r.slug}#comments`, hidden: Boolean(r.hiddenAt), featured: false, author: owner(r), createdAt: r.createdAt.toISOString() }));
}

/* ---------- people ---------- */

// Spelled out: in a one-table select Drizzle drops the table name, and inside a subquery "id" means something else.
const ME = sql.raw('"user"."id"');

export async function findUsers(f: { q?: string; show?: "all" | "banned" | "admins"; ids?: string[]; limit?: number }): Promise<AdminUser[]> {
  if (f.ids && !f.ids.length) return [];
  const n = (table: PgTable, col: SQL) => sql<number>`(select count(*)::int from ${table} x where ${col} = ${ME})`;
  const list = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      email: user.email,
      role: user.role,
      bannedAt: user.bannedAt,
      createdAt: user.createdAt,
      onboarded: sql<boolean>`${user.onboardedAt} is not null`,
      recipes: n(recipe, sql`x.author_id`),
      notes: n(comment, sql`x.author_id`),
      questions: n(question, sql`x.author_id`),
      answers: n(answer, sql`x.author_id`),
      reports: sql<number>`(select count(*)::int from ${report} x where x.target_type = 'user' and x.target_id = ${ME} and x.resolved_at is null)`,
    })
    .from(user)
    .where(
      and(
        f.ids ? inArray(user.id, f.ids) : undefined,
        f.q ? or(ilike(user.username, like(f.q)), ilike(user.name, like(f.q)), ilike(user.email, like(f.q))) : undefined,
        f.show === "banned" ? isNotNull(user.bannedAt) : f.show === "admins" ? eq(user.role, "admin") : undefined,
      ),
    )
    .orderBy(desc(user.createdAt))
    .limit(f.limit ?? 50);
  return list.map((u) => ({ ...u, username: u.username ?? "", isAdmin: u.role === "admin", banned: Boolean(u.bannedAt), createdAt: u.createdAt.toISOString() }));
}

export async function adminUser(username: string) {
  const found = await db.query.user.findFirst({ where: eq(user.username, username.toLowerCase()), columns: { id: true } });
  if (!found) return null;
  const [[u], recipes, notes, questions, answers] = await Promise.all([
    findUsers({ ids: [found.id] }),
    ...(["recipe", "comment", "question", "answer"] as const).map((t) => findContent(t, { authorId: found.id, limit: 20 })),
  ]);
  const posts = [...recipes, ...notes, ...questions, ...answers].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const reports = await reportsAbout([{ type: "user", id: found.id }, ...posts.map((p) => ({ type: p.type, id: p.id }))]);
  return { user: u, posts, reports };
}

/* ---------- reports ---------- */

const reportCols = { id: report.id, targetType: report.targetType, targetId: report.targetId, reason: report.reason, createdAt: report.createdAt, resolvedAt: report.resolvedAt, outcome: report.outcome, by: user.name, byUsername: user.username };

async function reportsAbout(targets: AdminTarget[]) {
  const list = await db
    .select(reportCols)
    .from(report)
    .innerJoin(user, eq(user.id, report.reporterId))
    .where(or(...targets.map((t) => and(eq(report.targetType, t.type), eq(report.targetId, t.id)))))
    .orderBy(desc(report.createdAt))
    .limit(50);
  return list.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), resolvedAt: r.resolvedAt?.toISOString() ?? null, byUsername: r.byUsername ?? "" }));
}

export async function openReportCount() {
  const [r] = await db.select({ n: sql<number>`count(distinct (${report.targetType}, ${report.targetId}))::int` }).from(report).where(isNull(report.resolvedAt));
  return Number(r.n);
}

/** The queue: one card per thing reported, with everyone's reasons, most recent first. */
export async function reportQueue(limit = 50): Promise<ReportCard[]> {
  const list = await db
    .select(reportCols)
    .from(report)
    .innerJoin(user, eq(user.id, report.reporterId))
    .where(isNull(report.resolvedAt))
    .orderBy(desc(report.createdAt))
    .limit(300);

  const groups = new Map<string, ReportCard>();
  for (const r of list) {
    const key = `${r.targetType}:${r.targetId}`;
    const g = groups.get(key) ?? { target: { type: r.targetType, id: r.targetId }, reasons: [], item: null, person: null, chat: null };
    g.reasons.push({ reason: r.reason, by: r.by, byUsername: r.byUsername ?? "", createdAt: r.createdAt.toISOString() });
    groups.set(key, g);
  }
  const cards = [...groups.values()].slice(0, limit);
  const idsOf = (type: string) => cards.filter((c) => c.target.type === type).map((c) => c.target.id);

  const items = (await Promise.all((["recipe", "comment", "question", "answer"] as const).map((t) => findContent(t, { ids: idsOf(t) })))).flat();
  const people = await findUsers({ ids: idsOf("user") });
  for (const c of cards) {
    c.item = items.find((i) => i.type === c.target.type && i.id === c.target.id) ?? null;
    c.person = c.target.type === "user" ? (people.find((p) => p.id === c.target.id) ?? null) : null;
    if (c.target.type === "conversation") c.chat = await reportedChat(c.target.id);
  }
  return cards;
}

/** The last 20 messages of a reported chat, and who is in it. Only ever loaded for chats someone in them reported. */
async function reportedChat(id: string): Promise<ReportCard["chat"]> {
  const [members, list] = await Promise.all([
    db
      .select({ id: user.id, name: user.name, username: user.username })
      .from(conversationMember)
      .innerJoin(user, eq(user.id, conversationMember.userId))
      .where(eq(conversationMember.conversationId, id)),
    db
      .select({ id: message.id, senderId: message.senderId, body: message.body, photoUrl: message.photoUrl, deletedAt: message.deletedAt, createdAt: message.createdAt })
      .from(message)
      .where(eq(message.conversationId, id))
      .orderBy(desc(message.createdAt))
      .limit(20),
  ]);
  if (!members.length) return null;
  return {
    members: members.map((m) => ({ ...m, username: m.username ?? "" })),
    messages: list.reverse().map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, photoUrl: m.photoUrl, deleted: Boolean(m.deletedAt), createdAt: m.createdAt.toISOString() })),
  };
}

/* ---------- doing things ---------- */

const DONE: Record<AdminAction, string> = {
  dismiss: "dismissed",
  hide: "hidden",
  unhide: "shown again",
  delete: "deleted",
  ban: "banned",
  unban: "unbanned",
  feature: "featured",
  unfeature: "no longer featured",
  make_admin: "made admin",
  remove_admin: "no longer admin",
  reset_onboarding: "onboarding reset",
};

const ALLOWED: Record<AdminTarget["type"], AdminAction[]> = {
  recipe: ["dismiss", "hide", "unhide", "delete", "feature", "unfeature"],
  comment: ["dismiss", "hide", "unhide", "delete"],
  question: ["dismiss", "hide", "unhide", "delete"],
  answer: ["dismiss", "hide", "unhide", "delete"],
  user: ["dismiss", "ban", "unban", "make_admin", "remove_admin", "reset_onboarding"],
  conversation: ["dismiss", "delete"],
};

/**
 * One admin action. It settles open reports about its target; `about` settles the report that led here too
 * (banning a cook from a reported note settles the note). Everything lands in the audit log with it.
 */
export async function act(adminId: string, input: { action: AdminAction; target: AdminTarget; about?: AdminTarget }) {
  const { action, target } = input;
  if (!ALLOWED[target.type].includes(action)) throw badRequest("That doesn't apply here.");

  await db.transaction(async (tx) => {
    const detail = action === "dismiss" ? undefined : target.type === "user" ? await actOnUser(tx, adminId, action, target.id) : await actOnContent(tx, action, target as AdminTarget & { type: AdminItem["type"] | "conversation" });

    if (["dismiss", "hide", "delete", "ban"].includes(action)) {
      for (const t of [target, ...(input.about ? [input.about] : [])]) {
        await tx
          .update(report)
          .set({ resolvedAt: new Date(), resolvedBy: adminId, outcome: DONE[action] })
          .where(and(eq(report.targetType, t.type), eq(report.targetId, t.id), isNull(report.resolvedAt)));
      }
    }
    await audit(tx, adminId, { action, targetType: target.type, targetId: target.id, detail });
  });
}

async function actOnUser(tx: Tx, adminId: string, action: AdminAction, id: string) {
  const [u] = await tx.select({ role: user.role, username: user.username }).from(user).where(eq(user.id, id)).for("update");
  if (!u) throw notFound("Cook");
  if (id === adminId && action !== "reset_onboarding") throw badRequest("You can't do that to yourself.");
  if (action === "ban" && u.role === "admin") throw badRequest("Take away their admin role first.");
  const set = {
    ban: { bannedAt: new Date() },
    unban: { bannedAt: null },
    make_admin: { role: "admin" as const },
    remove_admin: { role: "user" as const },
    reset_onboarding: { onboardedAt: null },
  }[action as "ban"];
  await tx.update(user).set(set).where(eq(user.id, id));
  // Logs them out everywhere.
  if (action === "ban") await tx.delete(session).where(eq(session.userId, id));
  return `@${u.username}`;
}

const short = (s: string) => (s.length > 80 ? `${s.slice(0, 79)}…` : s);

async function actOnContent(tx: Tx, action: AdminAction, target: { type: AdminItem["type"] | "conversation"; id: string }) {
  const { type, id } = target;
  if (type === "conversation") {
    const gone = await tx.delete(conversation).where(eq(conversation.id, id)).returning({ id: conversation.id });
    if (!gone.length) throw notFound("Chat");
    return undefined;
  }
  if (type === "recipe") {
    const [r] = await tx.select({ title: recipe.title, status: recipe.status }).from(recipe).where(eq(recipe.id, id)).for("update");
    if (!r || r.status === "draft") throw notFound("Recipe");
    if (action === "delete") await tx.delete(recipe).where(eq(recipe.id, id));
    else if (action === "feature" && r.status === "hidden") throw badRequest("Show it again before you feature it.");
    else
      await tx
        .update(recipe)
        .set({ hide: { status: "hidden" as const, featuredAt: null }, unhide: { status: "published" as const }, feature: { featuredAt: new Date() }, unfeature: { featuredAt: null } }[action as "hide"])
        .where(eq(recipe.id, id));
    return short(r.title);
  }

  // Hidden means deleted for everyone, with the words kept so it can come back.
  const now = new Date();
  const set = { hide: { deletedAt: now, hiddenAt: now }, unhide: { deletedAt: null, hiddenAt: null }, delete: { deletedAt: now, hiddenAt: null } }[action as "hide"];
  if (type === "question") {
    const [q] = await tx.select({ title: question.title }).from(question).where(and(eq(question.id, id), or(isNull(question.deletedAt), isNotNull(question.hiddenAt))));
    if (!q) throw notFound("Question");
    await tx.update(question).set(set).where(eq(question.id, id));
    return short(q.title);
  }
  if (type === "answer") {
    const [a] = await tx.select({ body: answer.body, questionId: answer.questionId }).from(answer).where(and(eq(answer.id, id), or(isNull(answer.deletedAt), isNotNull(answer.hiddenAt))));
    if (!a) throw notFound("Answer");
    await tx.update(answer).set(set).where(eq(answer.id, id));
    await tx
      .update(question)
      .set({
        answerCount: sql`(select count(*)::int from ${answer} x where x.question_id = ${a.questionId} and x.deleted_at is null)`,
        ...(action === "unhide" ? {} : { solvedAnswerId: sql`nullif(${question.solvedAnswerId}, ${id})` }),
      })
      .where(eq(question.id, a.questionId));
    return short(a.body);
  }
  const [c] = await tx.select({ body: comment.body, recipeId: comment.recipeId }).from(comment).where(and(eq(comment.id, id), or(isNull(comment.deletedAt), isNotNull(comment.hiddenAt))));
  if (!c) throw notFound("Note");
  await tx.update(comment).set(action === "delete" ? { ...set, body: "" } : set).where(eq(comment.id, id));
  await tx
    .update(recipe)
    .set({ commentCount: sql`(select count(*)::int from ${comment} x where x.recipe_id = ${c.recipeId} and x.deleted_at is null)` })
    .where(eq(recipe.id, c.recipeId));
  return short(c.body);
}

/* ---------- backup ---------- */

// Sign-in secrets never leave: sessions, linked accounts (password hashes live there), reset codes and counters.
const PRIVATE = new Set<unknown>([schema.session, schema.account, schema.verification, schema.rateLimit, schema.apiRateLimit]);

export const backupTables = () => (Object.values(schema) as unknown[]).filter((t): t is PgTable => is(t, PgTable) && !PRIVATE.has(t));

/** Every table as one JSON document, written out table by table so it never sits in memory whole. */
export async function* backup(): AsyncGenerator<string> {
  yield `{"app":"CrunchLy","exportedAt":${JSON.stringify(new Date().toISOString())},"tables":{`;
  let first = true;
  for (const t of backupTables()) {
    // shortcut: reads one table at a time, page it if a single table outgrows the Worker's 128 MB
    const all = await db.select().from(t);
    yield `${first ? "" : ","}${JSON.stringify(getTableName(t))}:${JSON.stringify(all)}`;
    first = false;
  }
  yield "}}";
}
