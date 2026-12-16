import { z } from "zod";

import { publicRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { DIET_KEYS, GEAR_KEYS, type DietKey, type GearKey } from "@/lib/kitchen";
import { fridgeInput } from "@/lib/validation";
import { matchFridge } from "@/lib/services/fridge";
import { getKitchen } from "@/lib/services/users";

const body = fridgeInput.extend({
  // Guests send their own setup; signed-in cooks use the one saved on their account.
  gear: z.array(z.enum(GEAR_KEYS as [GearKey, ...GearKey[]])).max(10).optional(),
  diet: z.enum(DIET_KEYS as [DietKey, ...DietKey[]]).optional(),
});

/** Recipes you can cook with these items. Works for guests, so the Fridge is usable before signing up. */
export const POST = publicRoute(
  async ({ req, viewer }) => {
    const input = await readJson(req, body);
    const kitchen = viewer ? await getKitchen(viewer.id) : null;
    return {
      items: await matchFridge(input.items, {
        viewerId: viewer?.id ?? null,
        gear: kitchen?.gear ?? input.gear ?? [],
        diet: ((kitchen?.diet ?? input.diet ?? "any") as DietKey),
      }),
    };
  },
  { limit: limits.fridge },
);
