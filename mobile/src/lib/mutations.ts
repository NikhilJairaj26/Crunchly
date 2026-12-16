import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";

import type { Page, RecipeCard, RecipeDetail } from "@/shared/types";
import { api } from "./api";
import { useSession } from "./auth";

type Patch = Partial<Pick<RecipeCard, "likedByMe" | "likeCount" | "savedByMe" | "saveCount">>;

/** Apply the same change to a recipe wherever it sits in the query cache. */
function patchEverywhere(qc: ReturnType<typeof useQueryClient>, id: string, patch: (r: RecipeCard) => Patch) {
  qc.setQueriesData<InfiniteData<Page<RecipeCard>> | RecipeDetail | { recipes: RecipeCard[] }>({}, (data) => {
    if (!data || typeof data !== "object") return data;
    if ("pages" in data) {
      return { ...data, pages: data.pages.map((p) => ({ ...p, items: p.items.map((r) => (r.id === id ? { ...r, ...patch(r) } : r)) })) };
    }
    if ("ingredients" in data && data.id === id) return { ...data, ...patch(data) };
    return data;
  });
}

function useNeedSignIn() {
  const { data } = useSession();
  return () => {
    if (data?.user) return false;
    router.push("/login");
    return true;
  };
}

export function useLike() {
  const qc = useQueryClient();
  const needSignIn = useNeedSignIn();
  const m = useMutation({
    mutationFn: ({ id, liked }: { id: string; liked: boolean }) =>
      api<{ likeCount: number }>(`/recipes/${id}/like`, { method: liked ? "PUT" : "DELETE" }),
    onMutate: ({ id, liked }) => {
      if (liked) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      patchEverywhere(qc, id, (r) => ({ likedByMe: liked, likeCount: Math.max(0, r.likeCount + (liked ? 1 : -1)) }));
    },
    onError: (_e, { id, liked }) =>
      patchEverywhere(qc, id, (r) => ({ likedByMe: !liked, likeCount: Math.max(0, r.likeCount + (liked ? -1 : 1)) })),
    onSuccess: (res, { id }) => patchEverywhere(qc, id, () => ({ likeCount: res.likeCount })),
  });
  return (id: string, liked: boolean) => !needSignIn() && m.mutate({ id, liked });
}

export function useSave() {
  const qc = useQueryClient();
  const needSignIn = useNeedSignIn();
  const m = useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) => api(`/recipes/${id}/save`, { method: saved ? "PUT" : "DELETE" }),
    onMutate: ({ id, saved }) => {
      Haptics.selectionAsync();
      patchEverywhere(qc, id, () => ({ savedByMe: saved }));
    },
    onError: (_e, { id, saved }) => patchEverywhere(qc, id, () => ({ savedByMe: !saved })),
    onSettled: () => qc.invalidateQueries({ queryKey: ["saved"] }),
  });
  return (id: string, saved: boolean) => !needSignIn() && m.mutate({ id, saved });
}
