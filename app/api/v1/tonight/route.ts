import { publicRoute, readQuery } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import type { DietKey } from "@/lib/kitchen";
import { tonightQuery } from "@/lib/validation";
import { pickTonight } from "@/lib/services/recipes";
import { getKitchen } from "@/lib/services/users";

/** Three recipes for tonight from three quick answers. */
export const GET = publicRoute(
  async ({ req, viewer }) => {
    const q = readQuery(req, tonightQuery);
    const kitchen = viewer ? await getKitchen(viewer.id) : { gear: [], diet: "any" };
    return {
      items: await pickTonight(
        {
          minutes: q.minutes === "any" ? null : (Number(q.minutes) as 15 | 30 | 60),
          effort: q.effort,
          maxCost: q.budget === "any" ? null : Number(q.budget),
          gear: kitchen.gear,
          diet: kitchen.diet as DietKey,
          shuffle: q.shuffle,
        },
        viewer?.id ?? null,
      ),
    };
  },
  { limit: limits.search },
);
