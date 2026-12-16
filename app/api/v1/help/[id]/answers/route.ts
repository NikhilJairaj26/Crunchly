import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { answerInput } from "@/lib/validation";
import { answerQuestion } from "@/lib/services/help";

export const POST = authedRoute<{ id: string }>(
  async ({ req, params, viewer }) => Response.json(await answerQuestion(viewer.id, params.id, await readJson(req, answerInput)), { status: 201 }),
  { limit: limits.comment },
);
