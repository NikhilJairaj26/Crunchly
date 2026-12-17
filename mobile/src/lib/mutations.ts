import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import type { QuestionSummary, RecipeCard } from "@/shared/types";
import { api, errorText } from "./api";
import { useSignedIn } from "./hooks";
import { openSheet } from "./sheets";
import { toast } from "./toast";

/** Copies cached data with one thing changed wherever it appears, however deep. Untouched parts keep their identity. */
function patchDeep(node: unknown, hit: (o: Record<string, unknown>) => boolean, change: object): unknown {
  if (Array.isArray(node)) {
    let changed = false;
    const next = node.map((x) => {
      const y = patchDeep(x, hit, change);
      changed ||= y !== x;
      return y;
    });
    return changed ? next : node;
  }
  if (!node || typeof node !== "object") return node;
  const o = node as Record<string, unknown>;
  const out: Record<string, unknown> = hit(o) ? { ...o, ...change } : o;
  let copy = out !== o ? out : null;
  for (const [k, v] of Object.entries(out)) {
    const y = patchDeep(v, hit, change);
    if (y !== v) (copy ??= { ...o })[k] = y;
  }
  return copy ?? o;
}

const patchAll = (qc: QueryClient, marker: string, id: string, change: object) =>
  qc.setQueriesData({}, (data: unknown) => patchDeep(data, (o) => o.id === id && marker in o, change));

export const patchRecipe = (qc: QueryClient, id: string, change: Partial<RecipeCard>) => patchAll(qc, "likedByMe", id, change);
export const patchQuestion = (qc: QueryClient, id: string, change: Partial<QuestionSummary>) => patchAll(qc, "stuckByMe", id, change);

/** "Tasted": the spoon. */
export function useTaste() {
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  return (r: RecipeCard, on = !r.likedByMe) =>
    signedIn(async () => {
      if (on === r.likedByMe) return;
      if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      patchRecipe(qc, r.id, { likedByMe: on, likeCount: Math.max(0, r.likeCount + (on ? 1 : -1)) });
      try {
        patchRecipe(qc, r.id, await api<{ likeCount: number }>(`/recipes/${r.id}/like`, { method: on ? "PUT" : "DELETE" }));
      } catch (e) {
        patchRecipe(qc, r.id, { likedByMe: r.likedByMe, likeCount: r.likeCount });
        toast.error(errorText(e));
      }
    });
}

/** The first tap saves. After that the bookmark opens your shelves. */
export function useSave() {
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  return (r: RecipeCard) =>
    signedIn(async () => {
      Haptics.selectionAsync();
      if (r.savedByMe) return openSheet({ kind: "save", recipeId: r.id });
      patchRecipe(qc, r.id, { savedByMe: true });
      try {
        await api(`/recipes/${r.id}/save`, { method: "PUT" });
        qc.invalidateQueries({ queryKey: ["box"] });
        qc.invalidateQueries({ queryKey: ["shelf"] });
        toast("In your Recipe box. Tap again to pick a shelf.");
      } catch (e) {
        patchRecipe(qc, r.id, { savedByMe: false });
        toast.error(errorText(e));
      }
    });
}

/** "Stuck on this too": a hand up. */
export function useStuck() {
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  return (q: QuestionSummary) =>
    signedIn(async () => {
      const on = !q.stuckByMe;
      Haptics.selectionAsync();
      patchQuestion(qc, q.id, { stuckByMe: on, stuckCount: q.stuckCount + (on ? 1 : -1) });
      try {
        patchQuestion(qc, q.id, await api<{ stuckCount: number }>(`/help/${q.id}/stuck`, { method: on ? "PUT" : "DELETE" }));
      } catch (e) {
        patchQuestion(qc, q.id, { stuckByMe: q.stuckByMe, stuckCount: q.stuckCount });
        toast.error(errorText(e));
      }
    });
}
