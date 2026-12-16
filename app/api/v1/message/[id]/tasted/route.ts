import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { tasteMessage } from "@/lib/services/messages";

type P = { id: string };

export const PUT = authedRoute<P>(async ({ params, viewer }) => tasteMessage(viewer.id, params.id, true), { limit: limits.reaction });
export const DELETE = authedRoute<P>(async ({ params, viewer }) => tasteMessage(viewer.id, params.id, false), { limit: limits.reaction });
