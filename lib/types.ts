/**
 * Shapes returned by the HTTP API. Shared by the web app and (copied into) the mobile app,
 * so keep this file free of server-only imports.
 */

export type Difficulty = "easy" | "medium" | "hard";

export type UserSummary = {
  id: string;
  username: string;
  name: string;
  image: string | null;
};

export type RecipeCard = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  coverUrl: string | null;
  totalMinutes: number | null;
  servings: number;
  difficulty: Difficulty;
  cuisine: string | null;
  tags: string[];
  /** Equipment needed (lib/kitchen.ts GEAR keys). */
  gear: string[];
  /** Rupees per plate, as estimated by the cook. */
  costPerServing: number | null;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  madeCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  status: "draft" | "published" | "hidden";
  publishedAt: string | null;
  author: UserSummary;
};

export type Ingredient = {
  id: string;
  quantity: number | null;
  unit: string | null;
  name: string;
  note: string | null;
  /** Pantry key (lib/pantry.ts), when we recognise the ingredient. */
  item: string | null;
};

export type Step = {
  id: string;
  body: string;
  imageUrl: string | null;
  timerMinutes: number | null;
};

export type RecipeDetail = RecipeCard & {
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number;
  ingredients: Ingredient[];
  steps: Step[];
  isOwner: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  body: string;
  createdAt: string;
  deleted: boolean;
  parentId: string | null;
  /** A "made it" note: the writer pressed "I made this". The body can be empty when there's a photo. */
  made: boolean;
  photoUrl: string | null;
  author: UserSummary;
  canDelete: boolean;
  replies: Comment[];
};

export type Profile = UserSummary & {
  bio: string | null;
  location: string | null;
  website: string | null;
  joinedAt: string;
  recipeCount: number;
  followerCount: number;
  followingCount: number;
  isMe: boolean;
  isFollowing: boolean;
  followsMe: boolean;
  isBlocked: boolean;
  /** Recipes this cook has made from others ("I made this"). */
  madeCount: number;
  /** Answers of theirs that worked for somebody else. */
  helpedCount: number;
  /** ISO dates (YYYY-MM-DD) in the last 7 days on which this cook logged a cook. */
  cookedDays: string[];
  kitchenGear: string[];
};

export type NotificationItem = {
  id: string;
  type: "like" | "comment" | "reply" | "follow" | "made" | "answer" | "solved" | "save" | "message";
  read: boolean;
  createdAt: string;
  actor: UserSummary;
  recipe: { slug: string; title: string } | null;
  excerpt: string | null;
  photoUrl: string | null;
  question: { id: string; title: string } | null;
};

export type CookLog = {
  id: string;
  photoUrl: string | null;
  note: string | null;
  createdAt: string;
  cook: UserSummary;
  recipe: { id: string; slug: string; title: string; coverUrl: string | null };
  canDelete: boolean;
};

/** A recipe scored against what's in someone's fridge. */
export type FridgeMatch = {
  recipe: RecipeCard;
  /** Pantry keys you have that the recipe uses (staples left out). */
  have: string[];
  /** Pantry keys the recipe needs that you don't have (staples left out). */
  missing: string[];
};

/** Recipes that use up an ingredient this recipe leaves half-finished. */
export type LeftoverGroup = { item: string; label: string; recipes: RecipeCard[] };

export type Kitchen = { gear: string[]; diet: string; onboarded: boolean };

/** A private shelf in someone's Recipe box. */
export type Collection = { id: string; name: string; count: number; covers: string[] };

export type QuestionSummary = {
  id: string;
  title: string;
  excerpt: string | null;
  photoUrl: string | null;
  tags: string[];
  answerCount: number;
  /** Cooks who are "stuck on this too". */
  stuckCount: number;
  stuckByMe: boolean;
  solved: boolean;
  /** The answer that worked, so lists can show it. */
  solution: { body: string; by: string } | null;
  author: UserSummary;
  recipe: { slug: string; title: string } | null;
  createdAt: string;
  lastActivityAt: string;
};

export type Answer = {
  id: string;
  body: string;
  photoUrl: string | null;
  helpfulCount: number;
  helpedByMe: boolean;
  isSolution: boolean;
  canDelete: boolean;
  author: UserSummary;
  createdAt: string;
};

export type QuestionDetail = QuestionSummary & {
  body: string | null;
  answers: Answer[];
  isMine: boolean;
};

export type Page<T> = { items: T[]; nextCursor: string | null };

export type ApiErrorBody = {
  error: { code: string; message: string; fields?: Record<string, string> };
};

/** An answer as it shows on its author's profile. */
export type GivenAnswer = {
  id: string;
  body: string;
  helpfulCount: number;
  isSolution: boolean;
  createdAt: string;
  question: { id: string; title: string; askedBy: string };
};

export type ChatMessage = {
  id: string;
  mine: boolean;
  body: string | null;
  photoUrl: string | null;
  tasted: boolean;
  deleted: boolean;
  createdAt: string;
  recipe: { slug: string; title: string; coverUrl: string | null; totalMinutes: number | null } | null;
  question: { id: string; title: string; solved: boolean; answerCount: number } | null;
  /** Someone's note on a recipe, passed on. */
  note: { body: string; by: string; recipeSlug: string; recipeTitle: string } | null;
  replyTo: { id: string; mine: boolean; text: string } | null;
};

export type ChatSummary = {
  id: string;
  with: UserSummary;
  last: { text: string; mine: boolean; createdAt: string };
  unread: number;
  muted: boolean;
  /** From someone the viewer doesn't follow and hasn't answered. */
  request: boolean;
};

export type Chat = {
  /** Null until the first message is sent. */
  id: string | null;
  with: UserSummary;
  messages: ChatMessage[];
  /** Pass as `before` for older messages. */
  earlier: string | null;
  /** When the other cook last read this, once they've accepted the chat. */
  seenAt: string | null;
  muted: boolean;
  request: boolean;
  /** The viewer wrote first and the other cook hasn't answered yet. */
  waiting: boolean;
  /** Pass as `since` to get only what changed. */
  now: string;
};
