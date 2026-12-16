import { z } from "zod";

import { authedRoute, readQuery } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { peopleToSendTo } from "@/lib/services/messages";
import { searchUsers } from "@/lib/services/users";

const query = z.object({ q: z.string().trim().max(60).default("") });

/** People to send a recipe to: recent chats and follows, or a search by name. */
export const GET = authedRoute(
  async ({ req, viewer }) => {
    const { q } = readQuery(req, query);
    const items = q ? await searchUsers(q, viewer.id, 12) : await peopleToSendTo(viewer.id);
    return { items: items.filter((u) => u.id !== viewer.id) };
  },
  { limit: limits.search },
);
