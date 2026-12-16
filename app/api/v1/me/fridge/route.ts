import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { fridgeInput } from "@/lib/validation";
import { getFridge, setFridge } from "@/lib/services/fridge";

export const GET = authedRoute(async ({ viewer }) => ({ items: await getFridge(viewer.id) }));

/** Replaces the whole fridge. */
export const PUT = authedRoute(
  async ({ req, viewer }) => ({ items: await setFridge(viewer.id, (await readJson(req, fridgeInput)).items) }),
  { limit: limits.fridge },
);
