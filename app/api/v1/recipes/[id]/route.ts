import { authedRoute, publicRoute, readJson } from "@/lib/api/handler";
import { notFound } from "@/lib/api/errors";
import { limits } from "@/lib/api/rate-limit";
import { recipeInput } from "@/lib/validation";
import { deleteRecipe, getRecipeById, updateRecipe } from "@/lib/services/recipes";

type P = { id: string };

export const GET = publicRoute<P>(async ({ params, viewer }) => {
  const found = await getRecipeById(params.id, viewer?.id ?? null);
  if (!found) throw notFound("Recipe");
  return found;
});

export const PUT = authedRoute<P>(
  async ({ req, params, viewer }) => {
    const input = await readJson(req, recipeInput);
    return updateRecipe(params.id, viewer.id, input);
  },
  { limit: limits.write },
);

export const DELETE = authedRoute<P>(
  async ({ params, viewer }) => {
    await deleteRecipe(params.id, viewer.id);
  },
  { limit: limits.write },
);
