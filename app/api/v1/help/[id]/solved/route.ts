import { z } from "zod";

import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { markSolved } from "@/lib/services/help";

const body = z.object({ answerId: z.string().uuid().nullable() });

/** The asker marks the answer that worked, or clears it with null. */
export const PUT = authedRoute<{ id: string }>(
  async ({ req, params, viewer }) => markSolved(viewer.id, params.id, (await readJson(req, body)).answerId),
  { limit: limits.write },
);
