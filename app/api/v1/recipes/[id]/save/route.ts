import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setSave } from "@/lib/services/recipes";
import { removeFromAllCollections } from "@/lib/services/collections";

type P = { id: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setSave(params.id, viewer.id, true), {
  limit: limits.reaction,
});

// Taking a recipe out of your box also takes it off your collection shelves.
export const DELETE = authedRoute<P>(async ({ params, viewer }) => {
  const result = await setSave(params.id, viewer.id, false);
  await removeFromAllCollections(viewer.id, params.id);
  return result;
}, {
  limit: limits.reaction,
});
