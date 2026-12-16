import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { collectionInput } from "@/lib/validation";
import { createCollection, listCollections } from "@/lib/services/collections";

export const GET = authedRoute(async ({ viewer }) => ({ items: await listCollections(viewer.id) }));

export const POST = authedRoute(
  async ({ req, viewer }) => Response.json(await createCollection(viewer.id, (await readJson(req, collectionInput)).name), { status: 201 }),
  { limit: limits.write },
);
