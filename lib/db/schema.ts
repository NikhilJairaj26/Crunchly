import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/* -------------------------------------------------------------------------- */
/* Auth (managed by Better Auth)                                              */
/* -------------------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  username: text("username").unique(),
  displayUsername: text("display_username"),
  bio: text("bio"),
  location: text("location"),
  website: text("website"),
  /** Equipment the cook has (see lib/kitchen.ts). Empty means "not set up": show everything. */
  kitchenGear: text("kitchen_gear")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  /** One of lib/kitchen.ts DIETS. */
  diet: text("diet").notNull().default("any"),
  /** "admin" opens /admin. Given with `npm run make-admin` or by another admin. */
  role: text("role").$type<"user" | "admin">().notNull().default("user"),
  /** Banned cooks are logged out and can't log in or post. */
  bannedAt: timestamp("banned_at", { withTimezone: true }),
  /** Set when the welcome steps are finished or skipped. */
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/** Used by Better Auth's database-backed rate limiter. */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* -------------------------------------------------------------------------- */
/* App                                                                        */
/* -------------------------------------------------------------------------- */

export const difficulty = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const recipeStatus = pgEnum("recipe_status", ["draft", "published", "hidden"]);
export const notificationType = pgEnum("notification_type", [
  "like",
  "comment",
  "reply",
  "follow",
  "made",
  "answer",
  "solved",
  "save",
  "message",
]);
export const reportTarget = pgEnum("report_target", ["recipe", "comment", "user", "question", "answer", "conversation"]);

export const recipe = pgTable(
  "recipe",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary"),
    coverUrl: text("cover_url"),
    prepMinutes: integer("prep_minutes"),
    cookMinutes: integer("cook_minutes"),
    servings: integer("servings").notNull().default(2),
    difficulty: difficulty("difficulty").notNull().default("easy"),
    cuisine: text("cuisine"),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    /** Equipment needed to cook it (lib/kitchen.ts GEAR keys). */
    gear: text("gear")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    /** The cook's estimate of what one plate costs, in rupees. */
    costPerServing: integer("cost_per_serving"),
    status: recipeStatus("status").notNull().default("draft"),
    /** Set when an admin put it at the top of the feed. */
    featuredAt: timestamp("featured_at", { withTimezone: true }),
    likeCount: integer("like_count").notNull().default(0),
    commentCount: integer("comment_count").notNull().default(0),
    saveCount: integer("save_count").notNull().default(0),
    madeCount: integer("made_count").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("recipe_author_idx").on(t.authorId, t.createdAt),
    index("recipe_published_idx").on(t.status, t.publishedAt, t.id),
  ],
);

export const ingredient = pgTable(
  "ingredient",
  {
    id: id(),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    quantity: doublePrecision("quantity"),
    unit: text("unit"),
    name: text("name").notNull(),
    note: text("note"),
    /** Pantry key (lib/pantry.ts) worked out from the name, for the Fridge and "Use the rest". */
    item: text("item"),
  },
  (t) => [index("ingredient_recipe_idx").on(t.recipeId, t.position), index("ingredient_item_idx").on(t.item)],
);

export const step = pgTable(
  "step",
  {
    id: id(),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    body: text("body").notNull(),
    imageUrl: text("image_url"),
    timerMinutes: integer("timer_minutes"),
  },
  (t) => [index("step_recipe_idx").on(t.recipeId, t.position)],
);

export const like = pgTable(
  "like",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.recipeId] }), index("like_recipe_idx").on(t.recipeId)],
);

export const save = pgTable(
  "save",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.recipeId] }), index("save_user_idx").on(t.userId, t.createdAt)],
);

export const comment = pgTable(
  "comment",
  {
    id: id(),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    body: text("body").notNull(),
    /** Set on a "made it" note: the cook it belongs to, which also holds the photo. */
    cookLogId: text("cook_log_id").references((): AnyPgColumn => cookLog.id, { onDelete: "set null" }),
    /** Set when an admin hid it. deletedAt is set too, and the words are kept so it can come back. */
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("comment_cook_log_idx").on(t.cookLogId),
    index("comment_recipe_idx").on(t.recipeId, t.createdAt),
    index("comment_parent_idx").on(t.parentId),
  ],
);

/** What a cook has at home right now. Pantry keys from lib/pantry.ts. */
export const fridgeItem = pgTable(
  "fridge_item",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    item: text("item").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.item] })],
);

/** "I made this": one time someone cooked a recipe. Its words are also the body of the linked comment. */
export const cookLog = pgTable(
  "cook_log",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    photoUrl: text("photo_url"),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("cook_log_recipe_idx").on(t.recipeId, t.createdAt), index("cook_log_user_idx").on(t.userId, t.createdAt)],
);

/** A cook's own private shelf in their Recipe box ("Exam week", "Sunday prep"). */
export const collection = pgTable(
  "collection",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("collection_user_name_idx").on(t.userId, t.name)],
);

export const collectionItem = pgTable(
  "collection_item",
  {
    collectionId: text("collection_id")
      .notNull()
      .references(() => collection.id, { onDelete: "cascade" }),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.collectionId, t.recipeId] }), index("collection_item_recipe_idx").on(t.recipeId)],
);

/** Kitchen help: a cooking question anyone can answer. */
export const question = pgTable(
  "question",
  {
    id: id(),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body"),
    photoUrl: text("photo_url"),
    recipeId: text("recipe_id").references(() => recipe.id, { onDelete: "set null" }),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    answerCount: integer("answer_count").notNull().default(0),
    /** Cooks who said "Stuck on this too". */
    stuckCount: integer("stuck_count").notNull().default(0),
    /** The answer the asker said worked. */
    solvedAnswerId: text("solved_answer_id"),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    /** Set when an admin hid it. deletedAt is set too, and the words are kept so it can come back. */
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("question_activity_idx").on(t.lastActivityAt, t.id), index("question_recipe_idx").on(t.recipeId)],
);

export const answer = pgTable(
  "answer",
  {
    id: id(),
    questionId: text("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    photoUrl: text("photo_url"),
    helpfulCount: integer("helpful_count").notNull().default(0),
    /** Set when an admin hid it. deletedAt is set too, and the words are kept so it can come back. */
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("answer_question_idx").on(t.questionId, t.createdAt)],
);

/** "Stuck on this too" on a question. One per cook per question. */
export const questionStuck = pgTable(
  "question_stuck",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] }), index("question_stuck_question_idx").on(t.questionId)],
);

/** "This helped" on an answer. One per cook per answer. */
export const answerVote = pgTable(
  "answer_vote",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    answerId: text("answer_id")
      .notNull()
      .references(() => answer.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.answerId] })],
);

export const follow = pgTable(
  "follow",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.followerId, t.followingId] }),
    index("follow_following_idx").on(t.followingId),
  ],
);

export const block = pgTable(
  "block",
  {
    blockerId: text("blocker_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    blockedId: text("blocked_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.blockerId, t.blockedId] }), index("block_blocked_idx").on(t.blockedId)],
);

export const report = pgTable("report", {
  id: id(),
  reporterId: text("reporter_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  targetType: reportTarget("target_type").notNull(),
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  resolvedBy: text("resolved_by").references(() => user.id, { onDelete: "set null" }),
  /** What the admin did: dismissed, hidden, deleted, banned. */
  outcome: text("outcome"),
  createdAt: createdAt(),
}, (t) => [index("report_target_idx").on(t.targetType, t.targetId), index("report_open_idx").on(t.resolvedAt, t.createdAt)]);

/** Everything an admin did, and when. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    adminId: text("admin_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    detail: text("detail"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_log_created_idx").on(t.createdAt)],
);

/** One row of switches for the whole site. */
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  /** Shown across the top of the site. Null means no banner. */
  notice: text("notice"),
  signupsOpen: boolean("signups_open").notNull().default(true),
  aiEnabled: boolean("ai_enabled").notNull().default(true),
  /** Phones with an older app are asked to update. */
  minAppVersion: text("min_app_version").notNull().default("1.0.0"),
  updatedAt: updatedAt(),
});

export const notification = pgTable(
  "notification",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    actorId: text("actor_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    recipeId: text("recipe_id").references(() => recipe.id, { onDelete: "cascade" }),
    commentId: text("comment_id").references(() => comment.id, { onDelete: "cascade" }),
    cookLogId: text("cook_log_id").references(() => cookLog.id, { onDelete: "cascade" }),
    questionId: text("question_id").references(() => question.id, { onDelete: "cascade" }),
    answerId: text("answer_id").references(() => answer.id, { onDelete: "cascade" }),
    conversationId: text("conversation_id").references(() => conversation.id, { onDelete: "cascade" }),
    /** Prevents duplicate like/follow notifications when users toggle repeatedly. */
    dedupeKey: text("dedupe_key"),
    read: boolean("read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("notification_user_idx").on(t.userId, t.createdAt),
    uniqueIndex("notification_dedupe_idx").on(t.dedupeKey),
  ],
);

/** A chat between two cooks. */
export const conversation = pgTable("conversation", {
  id: id(),
  /** Both user ids, sorted and joined, so two people only ever have one chat. */
  pairKey: text("pair_key").notNull().unique(),
  startedBy: text("started_by")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  /** Null while it waits in the other cook's Requests. */
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
});

export const conversationMember = pgTable(
  "conversation_member",
  {
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lastReadAt: timestamp("last_read_at", { withTimezone: true }),
    muted: boolean("muted").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.conversationId, t.userId] }), index("conversation_member_user_idx").on(t.userId)],
);

export const message = pgTable(
  "message",
  {
    id: id(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body"),
    photoUrl: text("photo_url"),
    recipeId: text("recipe_id").references(() => recipe.id, { onDelete: "set null" }),
    questionId: text("question_id").references(() => question.id, { onDelete: "set null" }),
    /** A note from a recipe, passed on. */
    commentId: text("comment_id").references(() => comment.id, { onDelete: "set null" }),
    replyToId: text("reply_to_id"),
    /** The other cook tapped the spoon on it. */
    tasted: boolean("tasted").notNull().default(false),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: createdAt(),
    /** Moves on when a message is tasted or deleted, so open chats can ask what changed since. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("message_conversation_idx").on(t.conversationId, t.createdAt), index("message_updated_idx").on(t.conversationId, t.updatedAt)],
);

/** Fixed-window counters for the app's own API rate limiting. */
export const apiRateLimit = pgTable("api_rate_limit", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
});

/* -------------------------------------------------------------------------- */
/* Relations                                                                  */
/* -------------------------------------------------------------------------- */

export const userRelations = relations(user, ({ many }) => ({
  recipes: many(recipe),
}));

export const recipeRelations = relations(recipe, ({ one, many }) => ({
  author: one(user, { fields: [recipe.authorId], references: [user.id] }),
  ingredients: many(ingredient),
  steps: many(step),
}));

export const ingredientRelations = relations(ingredient, ({ one }) => ({
  recipe: one(recipe, { fields: [ingredient.recipeId], references: [recipe.id] }),
}));

export const stepRelations = relations(step, ({ one }) => ({
  recipe: one(recipe, { fields: [step.recipeId], references: [recipe.id] }),
}));
