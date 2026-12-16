import { z } from "zod";

import { publicRoute, readQuery } from "@/lib/api/handler";
import { cursorQuery } from "@/lib/validation";
import { listFeed, timeFilter } from "@/lib/services/recipes";
import { getKitchen } from "@/lib/services/users";
import type { DietKey } from "@/lib/kitchen";

const query = cursorQuery.extend({
  tab: z.enum(["explore", "following"]).default("explore"),
  tag: z.string().trim().toLowerCase().max(24).optional(),
  /** "1" limits the feed to recipes the viewer's kitchen can cook. */
  fit: z.enum(["0", "1"]).default("0"),
  budget: z.enum(["50", "100"]).optional(),
  time: z.enum(["15", "30", "slow"]).optional(),
  /** Older mobile apps send this for "30 min or less". */
  quick: z.enum(["1"]).optional(),
  few: z.enum(["1"]).optional(),
});

export const GET = publicRoute(async ({ req, viewer }) => {
  const { fit, budget, time, quick, few, ...q } = readQuery(req, query);
  const kitchen = viewer && fit === "1" ? await getKitchen(viewer.id) : null;
  return listFeed({
    viewerId: viewer?.id ?? null,
    ...q,
    filters: {
      gear: kitchen?.gear,
      diet: kitchen?.diet as DietKey | undefined,
      maxCost: budget ? Number(budget) : undefined,
      ...timeFilter(time ?? (quick ? "30" : undefined)),
      maxServings: few ? 2 : undefined,
    },
  });
});
