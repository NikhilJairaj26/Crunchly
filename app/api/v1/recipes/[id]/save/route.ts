import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setSave } from "@/lib/services/recipes";

type P = { id: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setSave(params.id, viewer.id, true), {
  limit: limits.reaction,
});

export const DELETE = authedRoute<P>(({ params, viewer }) => setSave(params.id, viewer.id, false), {
  limit: limits.reaction,
});
