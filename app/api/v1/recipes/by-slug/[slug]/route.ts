import { publicRoute } from "@/lib/api/handler";
import { notFound } from "@/lib/api/errors";
import { getRecipeBySlug } from "@/lib/services/recipes";

export const GET = publicRoute<{ slug: string }>(async ({ params, viewer }) => {
  const found = await getRecipeBySlug(params.slug, viewer?.id ?? null);
  if (!found) throw notFound("Recipe");
  return found;
});
