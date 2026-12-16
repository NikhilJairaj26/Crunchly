import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { recipeInput } from "@/lib/validation";
import { createRecipe } from "@/lib/services/recipes";

export const POST = authedRoute(
  async ({ req, viewer }) => {
    const input = await readJson(req, recipeInput);
    const created = await createRecipe(viewer.id, input);
    return Response.json(created, { status: 201 });
  },
  { limit: limits.write },
);
