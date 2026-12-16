import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { deleteMessage } from "@/lib/services/messages";

export const DELETE = authedRoute<{ id: string }>(async ({ params, viewer }) => deleteMessage(viewer.id, params.id), { limit: limits.write });
