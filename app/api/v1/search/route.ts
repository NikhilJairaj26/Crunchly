import { z } from "zod";

import { publicRoute, readQuery } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { searchRecipes } from "@/lib/services/recipes";
import { searchUsers } from "@/lib/services/users";

const query = z.object({ q: z.string().trim().max(80).default("") });

export const GET = publicRoute(
  async ({ req, viewer }) => {
    const { q } = readQuery(req, query);
    if (q.length < 2) return { recipes: [], users: [] };
    const [recipes, users] = await Promise.all([
      searchRecipes({ q, viewerId: viewer?.id ?? null, limit: 24 }),
      searchUsers(q, viewer?.id ?? null),
    ]);
    return { recipes, users };
  },
  { limit: limits.search },
);
