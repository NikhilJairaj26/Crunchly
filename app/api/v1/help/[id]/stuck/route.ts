import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setStuck } from "@/lib/services/help";

type P = { id: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setStuck(viewer.id, params.id, true), { limit: limits.reaction });
export const DELETE = authedRoute<P>(({ params, viewer }) => setStuck(viewer.id, params.id, false), { limit: limits.reaction });
