import { z } from "zod";

import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { assertAiOn } from "@/lib/services/settings";
import { draftRecipe } from "@/lib/services/ai-recipe";

const body = z.union([
  z.object({ text: z.string().trim().min(20, "Say or type a bit more about the recipe.").max(12000) }),
  z.object({ draft: z.record(z.string(), z.unknown()), instruction: z.string().trim().min(2).max(600) }),
]);

/** Writes a recipe draft from text, or edits a draft as instructed. */
export const POST = authedRoute(async ({ req }) => {
  await assertAiOn();
  return draftRecipe(await readJson(req, body));
}, { limit: limits.ai });
