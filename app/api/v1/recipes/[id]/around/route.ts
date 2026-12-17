import { notFound } from "@/lib/api/errors";
import { publicRoute } from "@/lib/api/handler";
import { listMadeBy } from "@/lib/services/cook-log";
import { listQuestions } from "@/lib/services/help";
import { getRecipeById, leftoverIdeas } from "@/lib/services/recipes";

/** What sits under a recipe: who made it, questions about it and where the leftovers can go. */
export const GET = publicRoute<{ id: string }>(async ({ params, viewer }) => {
  const viewerId = viewer?.id ?? null;
  const recipe = await getRecipeById(params.id, viewerId);
  if (!recipe) throw notFound("Recipe");
  if (recipe.status !== "published") return { madeBy: { cooks: [], total: 0 }, questions: [], leftovers: [] };
  const [madeBy, questions, leftovers] = await Promise.all([
    listMadeBy(recipe.id),
    listQuestions({ viewerId, recipeId: recipe.id, limit: 4 }),
    leftoverIdeas(recipe, viewerId),
  ]);
  return { madeBy, questions: questions.items, leftovers };
});
