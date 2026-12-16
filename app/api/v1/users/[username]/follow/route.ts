import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setFollow } from "@/lib/services/users";

type P = { username: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setFollow(params.username, viewer.id, true), {
  limit: limits.reaction,
});

export const DELETE = authedRoute<P>(({ params, viewer }) => setFollow(params.username, viewer.id, false), {
  limit: limits.reaction,
});
