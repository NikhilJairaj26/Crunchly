import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { reportInput } from "@/lib/validation";
import { createReport } from "@/lib/services/users";

export const POST = authedRoute(
  async ({ req, viewer }) => {
    await createReport(viewer.id, await readJson(req, reportInput));
    return Response.json({ ok: true }, { status: 201 });
  },
  { limit: limits.report },
);
