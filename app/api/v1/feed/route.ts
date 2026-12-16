import { z } from "zod";

import { publicRoute, readQuery } from "@/lib/api/handler";
import { cursorQuery } from "@/lib/validation";
import { listFeed } from "@/lib/services/recipes";

const query = cursorQuery.extend({
  tab: z.enum(["explore", "following"]).default("explore"),
  tag: z.string().trim().toLowerCase().max(24).optional(),
});

export const GET = publicRoute(async ({ req, viewer }) => {
  const q = readQuery(req, query);
  return listFeed({ viewerId: viewer?.id ?? null, ...q });
});
