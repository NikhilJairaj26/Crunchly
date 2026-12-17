import { useSyncExternalStore } from "react";

export type Sendable = { recipeId: string } | { questionId: string } | { commentId: string };
export type ReportTarget = "recipe" | "comment" | "user" | "question" | "answer" | "conversation";

export type SheetState =
  | { kind: "send"; what: Sendable; title: string; link?: string }
  | { kind: "save"; recipeId: string }
  | { kind: "report"; targetType: ReportTarget; targetId: string }
  | { kind: "menu"; title?: string; items: { label: string; danger?: boolean; onPress: () => void }[] };

let current: SheetState | null = null;
const listeners = new Set<() => void>();

/** Opens one of the app's bottom sheets from anywhere. */
export function openSheet(next: SheetState | null) {
  current = next;
  listeners.forEach((l) => l());
}

export const useSheet = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
