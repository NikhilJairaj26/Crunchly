import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { deleteComment } from "@/lib/services/comments";

export const DELETE = authedRoute<{ id: string }>(
  async ({ params, viewer }) => {
    await deleteComment(params.id, viewer.id);
  },
  { limit: limits.write },
);
