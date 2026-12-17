import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { collectionInput } from "@/lib/validation";
import { boxCounts, createCollection, listCollections } from "@/lib/services/collections";

export const GET = authedRoute(async ({ viewer }) => {
  const [items, counts] = await Promise.all([listCollections(viewer.id), boxCounts(viewer.id)]);
  return { items, counts };
});

export const POST = authedRoute(
  async ({ req, viewer }) => Response.json(await createCollection(viewer.id, (await readJson(req, collectionInput)).name), { status: 201 }),
  { limit: limits.write },
);
