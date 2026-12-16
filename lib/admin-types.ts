import type { UserSummary } from "./types";

export type AdminAction = "dismiss" | "hide" | "unhide" | "delete" | "ban" | "unban" | "feature" | "unfeature" | "make_admin" | "remove_admin" | "reset_onboarding";

export type AdminTarget = { type: "recipe" | "comment" | "user" | "question" | "answer" | "conversation"; id: string };

type Person = { id: string; name: string; username: string };

export type AdminItem = {
  type: "recipe" | "comment" | "question" | "answer";
  id: string;
  title: string;
  body: string | null;
  href: string;
  hidden: boolean;
  featured: boolean;
  author: Person;
  createdAt: string;
};

export type AdminUser = UserSummary & {
  email: string;
  isAdmin: boolean;
  banned: boolean;
  onboarded: boolean;
  createdAt: string;
  recipes: number;
  notes: number;
  questions: number;
  answers: number;
  /** Open reports about the cook themselves. */
  reports: number;
};

export type ReportCard = {
  target: AdminTarget;
  reasons: { reason: string; by: string; byUsername: string; createdAt: string }[];
  /** Null when it's already gone. */
  item: AdminItem | null;
  person: AdminUser | null;
  chat: { members: Person[]; messages: { id: string; senderId: string; body: string | null; photoUrl: string | null; deleted: boolean; createdAt: string }[] } | null;
};

export type AdminStats = { key: string; label: string; week: number; month: number; days: { day: string; n: number }[] };

export type AuditEntry = { id: string; action: string; targetType: string | null; detail: string | null; createdAt: string; by: string };
