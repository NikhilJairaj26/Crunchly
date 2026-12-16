import { authedRoute, publicRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { cookLogInput } from "@/lib/validation";
import { listCookLogs, logCook } from "@/lib/services/cook-log";

type P = { id: string };

export const GET = publicRoute<P>(async ({ params, viewer }) => ({ items: await listCookLogs(params.id, viewer?.id ?? null, 24) }));

/** "I made this". */
export const POST = authedRoute<P>(
  async ({ req, params, viewer }) => {
    const created = await logCook(viewer.id, params.id, await readJson(req, cookLogInput));
    return Response.json(created, { status: 201 });
  },
  { limit: limits.comment },
);
