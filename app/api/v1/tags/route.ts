import { publicRoute } from "@/lib/api/handler";
import { helpTags } from "@/lib/services/help";
import { popularTags } from "@/lib/services/recipes";

export const GET = publicRoute(async ({ req }) => ({ items: new URL(req.url).searchParams.get("for") === "help" ? await helpTags() : await popularTags() }));
