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
  likeCount: number;
  commentCount: number;
  saveCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  status: "draft" | "published";
  publishedAt: string | null;
  author: UserSummary;
};

export type Ingredient = {
  id: string;
  quantity: number | null;
  unit: string | null;
  name: string;
  note: string | null;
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
};

export type NotificationItem = {
  id: string;
  type: "like" | "comment" | "reply" | "follow";
  read: boolean;
  createdAt: string;
  actor: UserSummary;
  recipe: { slug: string; title: string } | null;
  excerpt: string | null;
};

export type Page<T> = { items: T[]; nextCursor: string | null };

export type ApiErrorBody = {
  error: { code: string; message: string; fields?: Record<string, string> };
};
