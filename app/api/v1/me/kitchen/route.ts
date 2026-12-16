import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { kitchenInput } from "@/lib/validation";
import { getKitchen, updateKitchen } from "@/lib/services/users";

export const GET = authedRoute(({ viewer }) => getKitchen(viewer.id));

export const PUT = authedRoute(
  async ({ req, viewer }) => updateKitchen(viewer.id, await readJson(req, kitchenInput)),
  { limit: limits.write },
);
