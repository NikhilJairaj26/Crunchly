import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";

import type { Kitchen, Profile } from "@/shared/types";
import { api } from "./api";
import { useSession } from "./auth";

export type AppInfo = { minAppVersion: string; notice: string | null; aiEnabled: boolean; signupsOpen: boolean; photosOn: boolean; apkUrl: string };

/** Switches set in the admin panel, and whether photo uploads are set up. */
export function useAppInfo() {
  return useQuery({ queryKey: ["app"], queryFn: () => api<AppInfo>("/app"), staleTime: 5 * 60_000 }).data;
}

export type Viewer = { id: string; name: string; username: string; email: string; image?: string | null };

/** The signed-in cook, or null. */
export function useViewer() {
  const { data, isPending } = useSession();
  return { viewer: (data?.user as Viewer | undefined) ?? null, isPending };
}

/** Runs the action if you're signed in, and opens the login screen if you aren't. */
export function useSignedIn() {
  const { viewer } = useViewer();
  return (action: () => void) => (viewer ? action() : router.push("/login"));
}

export function useUnread() {
  const { viewer } = useViewer();
  const q = useQuery({
    queryKey: ["unread", viewer?.id],
    queryFn: () => api<{ notifications: number; messages: number }>("/me/unread"),
    enabled: Boolean(viewer),
    refetchInterval: 45_000,
  });
  return q.data ?? { notifications: 0, messages: 0 };
}

export function useKitchen() {
  const { viewer } = useViewer();
  return useQuery({ queryKey: ["kitchen", viewer?.id], queryFn: () => api<Kitchen>("/me/kitchen"), enabled: Boolean(viewer) });
}

export function useMe() {
  const { viewer } = useViewer();
  return useQuery({ queryKey: ["me", viewer?.id], queryFn: () => api<{ profile: Profile }>("/me"), enabled: Boolean(viewer) });
}

/** Pull to refresh for the given queries. The spinner only shows for a pull, never for a quiet reload. */
export function usePull(...keys: string[]) {
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  async function onRefresh() {
    setRefreshing(true);
    await Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: [k] }))).catch(() => {});
    setRefreshing(false);
  }
  return { refreshing, onRefresh };
}
