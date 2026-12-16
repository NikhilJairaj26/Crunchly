import { z } from "zod";

import { authedRoute, readJson } from "@/lib/api/handler";
import { markRead } from "@/lib/services/notifications";

const body = z.object({ ids: z.array(z.string().uuid()).max(100).optional() });

export const POST = authedRoute(async ({ req, viewer }) => {
  const { ids } = await readJson(req, body);
  await markRead(viewer.id, ids);
});
