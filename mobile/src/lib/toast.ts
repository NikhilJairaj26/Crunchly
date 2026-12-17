import { useSyncExternalStore } from "react";

type Toast = { id: number; text: string; bad?: boolean } | null;
let current: Toast = null;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

function set(next: Toast) {
  current = next;
  listeners.forEach((l) => l());
}

/** A line at the bottom of the screen that goes away by itself. */
export function toast(text: string, opts: { bad?: boolean } = {}) {
  clearTimeout(timer);
  set({ id: Date.now(), text, ...opts });
  timer = setTimeout(() => set(null), 3500);
}
toast.error = (text: string) => toast(text, { bad: true });

export const useToast = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
