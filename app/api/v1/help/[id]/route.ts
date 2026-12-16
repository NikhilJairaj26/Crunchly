import { authedRoute, publicRoute } from "@/lib/api/handler";
import { notFound } from "@/lib/api/errors";
import { limits } from "@/lib/api/rate-limit";
import { deleteQuestion, getQuestion } from "@/lib/services/help";

type P = { id: string };

export const GET = publicRoute<P>(async ({ params, viewer }) => {
  const q = await getQuestion(params.id, viewer?.id ?? null);
  if (!q) throw notFound("Question");
  return q;
});

export const DELETE = authedRoute<P>(({ params, viewer }) => deleteQuestion(viewer.id, params.id), { limit: limits.write });
