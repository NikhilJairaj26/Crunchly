import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setInCollection } from "@/lib/services/collections";

type P = { id: string; recipeId: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setInCollection(viewer.id, params.id, params.recipeId, true), { limit: limits.reaction });
export const DELETE = authedRoute<P>(({ params, viewer }) => setInCollection(viewer.id, params.id, params.recipeId, false), { limit: limits.reaction });
