import { authedRoute } from "@/lib/api/handler";
import { collectionsForRecipe, listCollections } from "@/lib/services/collections";

/** Your collections, and which of them hold this recipe (for the "Save to…" menu). */
export const GET = authedRoute<{ id: string }>(async ({ params, viewer }) => {
  const [all, inIds] = await Promise.all([listCollections(viewer.id), collectionsForRecipe(viewer.id, params.id)]);
  return { items: all.map((c) => ({ id: c.id, name: c.name, count: c.count })), selected: inIds };
});
