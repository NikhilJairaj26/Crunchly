import { publicRoute } from "@/lib/api/handler";
import { latestMade } from "@/lib/services/cook-log";
import { featuredRecipe } from "@/lib/services/recipes";
import { suggestedCooks } from "@/lib/services/users";

/** What sits around the feed: what people cooked lately, the featured recipe and cooks to follow. */
export const GET = publicRoute(async ({ viewer }) => {
  const id = viewer?.id ?? null;
  const [made, featured, cooks] = await Promise.all([latestMade(id, 10), featuredRecipe(id), suggestedCooks(id, 5)]);
  return { made, featured, cooks };
});
