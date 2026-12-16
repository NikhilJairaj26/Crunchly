import { useEffect, useSyncExternalStore } from "react";

export type Unread = { notifications: number; messages: number };

// One number for the whole page: the desktop bell, the phone bell and the nav all read this.
let current: Partial<Unread> | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export function setUnread(next: Partial<Unread> | null) {
  current = next ? { ...current, ...next } : null;
  listeners.forEach((fn) => fn());
}

export async function refreshUnread() {
  // Plain fetch: an expired session in a background tab shouldn't throw someone out to the login page.
  const res = await fetch("/api/v1/me/unread").catch(() => null);
  if (res?.ok) setUnread((await res.json()) as Unread);
}

export function useUnread(initial: Unread): Unread {
  return { ...initial, ...useSyncExternalStore(subscribe, () => current, () => null) };
}

/** Keeps the counts fresh while the tab is being looked at. Mount once. */
export function usePollUnread(everyMs = 60_000) {
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && void refreshUnread();
    const id = setInterval(tick, everyMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [everyMs]);
}
