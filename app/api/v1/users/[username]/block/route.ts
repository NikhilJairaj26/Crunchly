import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { setBlock } from "@/lib/services/users";

type P = { username: string };

export const PUT = authedRoute<P>(({ params, viewer }) => setBlock(params.username, viewer.id, true), {
  limit: limits.write,
});

export const DELETE = authedRoute<P>(({ params, viewer }) => setBlock(params.username, viewer.id, false), {
  limit: limits.write,
});
