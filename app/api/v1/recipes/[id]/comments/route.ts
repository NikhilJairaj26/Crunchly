import { authedRoute, publicRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { commentInput } from "@/lib/validation";
import { addComment, listComments } from "@/lib/services/comments";

type P = { id: string };

export const GET = publicRoute<P>(async ({ params, viewer }) => ({
  items: await listComments(params.id, viewer?.id ?? null),
}));

export const POST = authedRoute<P>(
  async ({ req, params, viewer }) => {
    const input = await readJson(req, commentInput);
    const created = await addComment(params.id, viewer.id, input);
    return Response.json(created, { status: 201 });
  },
  { limit: limits.comment },
);
