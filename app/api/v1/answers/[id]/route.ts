import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { deleteAnswer } from "@/lib/services/help";

export const DELETE = authedRoute<{ id: string }>(({ params, viewer }) => deleteAnswer(viewer.id, params.id), { limit: limits.write });
