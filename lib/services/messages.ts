import "server-only";
import { and, desc, eq, gt, isNull, lt, ne, not, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { badRequest, forbidden, notFound } from "@/lib/api/errors";
import { db, rows } from "@/lib/db";
import { block, comment, conversation, conversationMember, follow, message, notification, question, recipe, user } from "@/lib/db/schema";
import type { Chat, ChatMessage, ChatSummary, UserSummary } from "@/lib/types";
import { assertOwnImage, blockedBetween, decodeCursor, encodeCursor } from "./shared";

// One chat per pair of cooks, so everything here is addressed by the other cook's username.

const PAGE = 40;
const pairOf = (a: string, b: string) => [a, b].sort().join(":");

const who = (u: { id: string; username: string | null; name: string; image: string | null }): UserSummary => ({ id: u.id, username: u.username ?? "", name: u.name, image: u.image });

/** The cook on the other side. Someone who blocked you, or whom you blocked, isn't there. */
async function otherCook(viewerId: string, username: string): Promise<UserSummary> {
  const [u] = await db
    .select({ id: user.id, username: user.username, name: user.name, image: user.image })
    .from(user)
    .where(and(eq(user.username, username.toLowerCase()), not(blockedBetween(viewerId, user.id))))
    .limit(1);
  if (!u) throw notFound("Cook");
  if (u.id === viewerId) throw badRequest("That's you. Write it on the fridge instead.");
  return who(u);
}

const follows = async (followerId: string, followingId: string) =>
  Boolean(await db.query.follow.findFirst({ where: and(eq(follow.followerId, followerId), eq(follow.followingId, followingId)) }));

const replied = alias(message, "replied");
const noteRecipe = alias(recipe, "note_recipe");
const noteAuthor = alias(user, "note_author");

/** What a message says in one line, for lists and quoted replies. */
function inShort(m: { body: string | null; photoUrl: string | null; deleted: boolean; recipeTitle?: string | null; questionTitle?: string | null; note?: boolean }) {
  if (m.deleted) return "Deleted message";
  if (m.body) return m.body.slice(0, 140);
  return m.recipeTitle ?? m.questionTitle ?? (m.photoUrl ? "A photo" : m.note ? "A note" : "Something shared");
}

async function loadMessages(viewerId: string, conversationId: string, opts: { since?: string; before?: string }) {
  const c = decodeCursor(opts.before);
  const list = await db
    .select({
      id: message.id,
      senderId: message.senderId,
      body: message.body,
      photoUrl: message.photoUrl,
      tasted: message.tasted,
      deletedAt: message.deletedAt,
      createdAt: message.createdAt,
      recipeSlug: recipe.slug,
      recipeTitle: recipe.title,
      recipeCover: recipe.coverUrl,
      recipeMinutes: sql<number | null>`nullif(coalesce(${recipe.prepMinutes}, 0) + coalesce(${recipe.cookMinutes}, 0), 0)`,
      questionId: question.id,
      questionTitle: question.title,
      questionSolved: question.solvedAnswerId,
      questionAnswers: question.answerCount,
      noteBody: comment.body,
      noteBy: noteAuthor.name,
      noteSlug: noteRecipe.slug,
      noteTitle: noteRecipe.title,
      replyId: replied.id,
      replySender: replied.senderId,
      replyBody: replied.body,
      replyPhoto: replied.photoUrl,
      replyNote: replied.commentId,
      replyDeleted: replied.deletedAt,
    })
    .from(message)
    .leftJoin(recipe, and(eq(recipe.id, message.recipeId), eq(recipe.status, "published")))
    .leftJoin(question, and(eq(question.id, message.questionId), isNull(question.deletedAt)))
    .leftJoin(comment, and(eq(comment.id, message.commentId), isNull(comment.deletedAt)))
    .leftJoin(noteRecipe, and(eq(noteRecipe.id, comment.recipeId), eq(noteRecipe.status, "published")))
    .leftJoin(noteAuthor, eq(noteAuthor.id, comment.authorId))
    .leftJoin(replied, eq(replied.id, message.replyToId))
    .where(
      and(
        eq(message.conversationId, conversationId),
        opts.since ? gt(message.updatedAt, new Date(opts.since)) : undefined,
        c ? or(lt(message.createdAt, c.date), and(eq(message.createdAt, c.date), lt(message.id, c.id))) : undefined,
      ),
    )
    .orderBy(desc(message.createdAt), desc(message.id))
    .limit(opts.since ? 200 : PAGE + 1);

  const page = opts.since ? list : list.slice(0, PAGE);
  const oldest = page.at(-1);
  const messages: ChatMessage[] = page
    .map((m) => {
      const deleted = Boolean(m.deletedAt);
      return {
        id: m.id,
        mine: m.senderId === viewerId,
        body: deleted ? null : m.body,
        photoUrl: deleted ? null : m.photoUrl,
        tasted: !deleted && m.tasted,
        deleted,
        createdAt: m.createdAt.toISOString(),
        recipe: !deleted && m.recipeSlug && m.recipeTitle ? { slug: m.recipeSlug, title: m.recipeTitle, coverUrl: m.recipeCover, totalMinutes: m.recipeMinutes } : null,
        question: !deleted && m.questionId && m.questionTitle ? { id: m.questionId, title: m.questionTitle, solved: Boolean(m.questionSolved), answerCount: m.questionAnswers ?? 0 } : null,
        note: !deleted && m.noteBody !== null && m.noteSlug && m.noteTitle ? { body: m.noteBody, by: m.noteBy ?? "", recipeSlug: m.noteSlug, recipeTitle: m.noteTitle } : null,
        replyTo:
          !deleted && m.replyId
            ? { id: m.replyId, mine: m.replySender === viewerId, text: inShort({ body: m.replyBody, photoUrl: m.replyPhoto, deleted: Boolean(m.replyDeleted), note: Boolean(m.replyNote) }) }
            : null,
      };
    })
    .reverse();
  return { messages, earlier: !opts.since && list.length > PAGE && oldest ? encodeCursor(oldest.createdAt, oldest.id) : null };
}

/** A chat with one cook. `since` returns only what changed (open chats poll with it), `before` pages back. */
export async function getChat(viewerId: string, username: string, opts: { since?: string; before?: string } = {}): Promise<Chat> {
  // A few seconds of overlap: a message saved while we were reading still turns up next time, and clients merge by id.
  const now = new Date(Date.now() - 5000).toISOString();
  const other = await otherCook(viewerId, username);
  const chat = await db.query.conversation.findFirst({ where: eq(conversation.pairKey, pairOf(viewerId, other.id)) });
  if (!chat) return { id: null, with: other, messages: [], earlier: null, seenAt: null, muted: false, request: false, waiting: false, now };

  const [members, { messages, earlier }, notARequest] = await Promise.all([
    db.select().from(conversationMember).where(eq(conversationMember.conversationId, chat.id)),
    loadMessages(viewerId, chat.id, opts),
    chat.acceptedAt || chat.startedBy === viewerId ? true : follows(viewerId, other.id),
  ]);
  const me = members.find((m) => m.userId === viewerId);
  const them = members.find((m) => m.userId === other.id);
  return {
    id: chat.id,
    with: other,
    messages,
    earlier,
    // Nobody learns that you opened their request.
    seenAt: chat.acceptedAt ? (them?.lastReadAt?.toISOString() ?? null) : null,
    muted: me?.muted ?? false,
    request: !notARequest,
    waiting: !chat.acceptedAt && chat.startedBy === viewerId,
    now,
  };
}

export type MessageInput = {
  body?: string | null;
  photoUrl?: string | null;
  recipeId?: string | null;
  questionId?: string | null;
  commentId?: string | null;
  replyToId?: string | null;
};

/** Send to a cook. The first message opens the chat; if they don't follow you it waits in their Requests. */
export async function sendMessage(viewerId: string, username: string, input: MessageInput): Promise<{ id: string }> {
  const other = await otherCook(viewerId, username);
  assertOwnImage(input.photoUrl, viewerId);

  // Only things anyone could open.
  if (input.recipeId && !(await db.query.recipe.findFirst({ where: and(eq(recipe.id, input.recipeId), eq(recipe.status, "published")) }))) throw notFound("Recipe");
  if (input.questionId && !(await db.query.question.findFirst({ where: and(eq(question.id, input.questionId), isNull(question.deletedAt)) }))) throw notFound("Question");
  if (input.commentId) {
    const [note] = await db
      .select({ id: comment.id })
      .from(comment)
      .innerJoin(recipe, and(eq(recipe.id, comment.recipeId), eq(recipe.status, "published")))
      .where(and(eq(comment.id, input.commentId), isNull(comment.deletedAt)));
    if (!note) throw notFound("Note");
  }

  const theyFollow = await follows(other.id, viewerId);
  const at = new Date();

  return db.transaction(async (tx) => {
    const pairKey = pairOf(viewerId, other.id);
    await tx
      .insert(conversation)
      .values({ pairKey, startedBy: viewerId, acceptedAt: theyFollow ? at : null, lastMessageAt: at })
      .onConflictDoNothing({ target: conversation.pairKey });
    const [chat] = await tx.select().from(conversation).where(eq(conversation.pairKey, pairKey)).for("update");
    await tx
      .insert(conversationMember)
      .values([
        { conversationId: chat.id, userId: viewerId, lastReadAt: at },
        { conversationId: chat.id, userId: other.id },
      ])
      .onConflictDoNothing();

    if (input.replyToId) {
      const [target] = await tx
        .select({ id: message.id })
        .from(message)
        .where(and(eq(message.id, input.replyToId), eq(message.conversationId, chat.id)));
      if (!target) throw notFound("Message");
    }

    const [sent] = await tx
      .insert(message)
      .values({
        conversationId: chat.id,
        senderId: viewerId,
        body: input.body || null,
        photoUrl: input.photoUrl ?? null,
        recipeId: input.recipeId ?? null,
        questionId: input.questionId ?? null,
        commentId: input.commentId ?? null,
        replyToId: input.replyToId ?? null,
        createdAt: at,
        updatedAt: at,
      })
      .returning({ id: message.id });

    // Answering a request accepts it, and so does the other cook having followed you since.
    const accepted = Boolean(chat.acceptedAt) || chat.startedBy !== viewerId || theyFollow;
    await tx
      .update(conversation)
      .set({ lastMessageAt: at, ...(accepted && !chat.acceptedAt ? { acceptedAt: at } : {}) })
      .where(eq(conversation.id, chat.id));
    await tx.update(conversationMember).set({ lastReadAt: at }).where(seat(chat.id, viewerId));

    const [them] = await tx.select({ muted: conversationMember.muted }).from(conversationMember).where(seat(chat.id, other.id));
    // One line in the bell per chat, brought back to the top. Requests stay quiet.
    if (accepted && !them?.muted) {
      await tx
        .insert(notification)
        .values({ userId: other.id, actorId: viewerId, type: "message", conversationId: chat.id, dedupeKey: `message:${chat.id}:${other.id}`, createdAt: at })
        .onConflictDoUpdate({ target: notification.dedupeKey, set: { read: false, createdAt: at } });
    }
    return sent;
  });
}

type ListRow = {
  id: string;
  other_id: string;
  username: string | null;
  name: string;
  image: string | null;
  muted: boolean;
  request: boolean;
  unread: number;
  sender_id: string;
  body: string | null;
  photo_url: string | null;
  deleted_at: string | null;
  comment_id: string | null;
  recipe_title: string | null;
  question_title: string | null;
  created_at: string;
};

const unreadIn = (viewerId: string) => sql`(
  select count(*)::int from ${message} x
  where x.conversation_id = c.id and x.sender_id <> ${viewerId} and x.deleted_at is null and (me.last_read_at is null or x.created_at > me.last_read_at)
)`;

const notBlocked = (viewerId: string) => sql`not exists (
  select 1 from ${block} b where (b.blocker_id = ${viewerId} and b.blocked_id = other.user_id) or (b.blocker_id = other.user_id and b.blocked_id = ${viewerId})
)`;

/** Every chat, newest first. Requests are flagged so they can sit in their own list. */
export async function listChats(viewerId: string, limit = 100): Promise<ChatSummary[]> {
  const list = await rows<ListRow>(sql`
    select c.id, u.id as other_id, u.username, u.name, u.image, me.muted, ${unreadIn(viewerId)} as unread,
      (c.accepted_at is null and c.started_by <> ${viewerId}
        and not exists (select 1 from ${follow} f where f.follower_id = ${viewerId} and f.following_id = other.user_id)) as request,
      m.sender_id, m.body, m.photo_url, m.deleted_at, m.comment_id, r.title as recipe_title, q.title as question_title, m.created_at
    from ${conversationMember} me
    join ${conversation} c on c.id = me.conversation_id
    join ${conversationMember} other on other.conversation_id = c.id and other.user_id <> me.user_id
    join ${user} u on u.id = other.user_id
    join lateral (select * from ${message} y where y.conversation_id = c.id order by y.created_at desc, y.id desc limit 1) m on true
    left join ${recipe} r on r.id = m.recipe_id and r.status = 'published'
    left join ${question} q on q.id = m.question_id and q.deleted_at is null
    where me.user_id = ${viewerId} and ${notBlocked(viewerId)}
    order by c.last_message_at desc
    limit ${limit}`);
  return list.map((r) => ({
    id: r.id,
    with: who({ id: r.other_id, username: r.username, name: r.name, image: r.image }),
    last: {
      text: inShort({ body: r.body, photoUrl: r.photo_url, deleted: Boolean(r.deleted_at), recipeTitle: r.recipe_title, questionTitle: r.question_title, note: Boolean(r.comment_id) }),
      mine: r.sender_id === viewerId,
      createdAt: new Date(r.created_at).toISOString(),
    },
    unread: Number(r.unread),
    muted: r.muted,
    request: r.request,
  }));
}

/** How many chats have something new, for the number on Messages. Muted ones don't count. */
export async function unreadChats(viewerId: string): Promise<number> {
  const [row] = await rows<{ n: number }>(sql`
    select count(*)::int as n
    from ${conversationMember} me
    join ${conversation} c on c.id = me.conversation_id
    join ${conversationMember} other on other.conversation_id = c.id and other.user_id <> me.user_id
    where me.user_id = ${viewerId} and not me.muted and ${unreadIn(viewerId)} > 0 and ${notBlocked(viewerId)}`);
  return Number(row?.n ?? 0);
}

async function chatWith(viewerId: string, username: string) {
  const other = await otherCook(viewerId, username);
  return db.query.conversation.findFirst({ where: eq(conversation.pairKey, pairOf(viewerId, other.id)) });
}

const seat = (chatId: string, userId: string) => and(eq(conversationMember.conversationId, chatId), eq(conversationMember.userId, userId));

export async function readChat(viewerId: string, username: string) {
  const chat = await chatWith(viewerId, username);
  if (!chat) return;
  await db.update(conversationMember).set({ lastReadAt: new Date() }).where(seat(chat.id, viewerId));
  await db.update(notification).set({ read: true }).where(eq(notification.dedupeKey, `message:${chat.id}:${viewerId}`));
}

export async function muteChat(viewerId: string, username: string, muted: boolean) {
  const chat = await chatWith(viewerId, username);
  if (!chat) throw notFound("Chat");
  await db.update(conversationMember).set({ muted }).where(seat(chat.id, viewerId));
}

/** The message, if the viewer is in its chat. */
async function messageFor(viewerId: string, id: string) {
  const [m] = await db
    .select({ id: message.id, senderId: message.senderId })
    .from(message)
    .innerJoin(conversationMember, and(eq(conversationMember.conversationId, message.conversationId), eq(conversationMember.userId, viewerId)))
    .where(and(eq(message.id, id), isNull(message.deletedAt)));
  if (!m) throw notFound("Message");
  return m;
}

export async function deleteMessage(viewerId: string, id: string) {
  const m = await messageFor(viewerId, id);
  if (m.senderId !== viewerId) throw forbidden();
  await db.update(message).set({ deletedAt: new Date(), updatedAt: new Date() }).where(eq(message.id, id));
}

/** The spoon on a message. Only for what the other cook wrote. */
export async function tasteMessage(viewerId: string, id: string, tasted: boolean) {
  const m = await messageFor(viewerId, id);
  if (m.senderId === viewerId) throw badRequest("You can't taste your own message.");
  const [blocked] = await db
    .select({ id: user.id })
    .from(user)
    .where(and(eq(user.id, m.senderId), blockedBetween(viewerId, user.id)));
  if (blocked) throw notFound("Message");
  await db.update(message).set({ tasted, updatedAt: new Date() }).where(eq(message.id, id));
}

export async function assertInConversation(viewerId: string, conversationId: string) {
  if (!(await db.query.conversationMember.findFirst({ where: seat(conversationId, viewerId) }))) throw notFound("Chat");
}

/** Who to send something to: people you talk to, then people you follow. */
export async function peopleToSendTo(viewerId: string, limit = 24): Promise<UserSummary[]> {
  const [chats, following] = await Promise.all([
    listChats(viewerId, limit),
    db
      .select({ id: user.id, username: user.username, name: user.name, image: user.image })
      .from(follow)
      .innerJoin(user, eq(user.id, follow.followingId))
      .where(and(eq(follow.followerId, viewerId), ne(user.id, viewerId), not(blockedBetween(viewerId, user.id))))
      .orderBy(desc(follow.createdAt))
      .limit(limit),
  ]);
  const people = new Map<string, UserSummary>();
  for (const u of [...chats.filter((c) => !c.request).map((c) => c.with), ...following.map(who)]) if (!people.has(u.id)) people.set(u.id, u);
  return [...people.values()].slice(0, limit);
}
