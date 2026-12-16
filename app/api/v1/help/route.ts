import { z } from "zod";

import { authedRoute, publicRoute, readJson, readQuery } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { cursorQuery, questionInput } from "@/lib/validation";
import { askQuestion, listQuestions } from "@/lib/services/help";

const query = cursorQuery.extend({
  filter: z.enum(["recent", "unanswered", "solved"]).default("recent"),
  tag: z.string().trim().toLowerCase().max(24).optional(),
  recipeId: z.string().uuid().optional(),
  q: z.string().trim().max(80).optional(),
});

export const GET = publicRoute(async ({ req, viewer }) => listQuestions({ viewerId: viewer?.id ?? null, ...readQuery(req, query) }), { limit: limits.search });

export const POST = authedRoute(
  async ({ req, viewer }) => Response.json(await askQuestion(viewer.id, await readJson(req, questionInput)), { status: 201 }),
  { limit: limits.comment },
);
