import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { collectionInput } from "@/lib/validation";
import { collectionRecipes, deleteCollection, renameCollection } from "@/lib/services/collections";

type P = { id: string };

export const GET = authedRoute<P>(async ({ params, viewer }) => ({ items: (await collectionRecipes(viewer.id, params.id)).items, nextCursor: null }));

export const PATCH = authedRoute<P>(
  async ({ req, params, viewer }) => renameCollection(viewer.id, params.id, (await readJson(req, collectionInput)).name),
  { limit: limits.write },
);

export const DELETE = authedRoute<P>(({ params, viewer }) => deleteCollection(viewer.id, params.id), { limit: limits.write });
