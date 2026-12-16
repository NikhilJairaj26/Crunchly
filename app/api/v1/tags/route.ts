import { publicRoute } from "@/lib/api/handler";
import { popularTags } from "@/lib/services/recipes";

export const GET = publicRoute(async () => ({ items: await popularTags() }));
