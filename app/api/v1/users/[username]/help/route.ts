import { z } from "zod";

import { notFound } from "@/lib/api/errors";
import { publicRoute, readQuery } from "@/lib/api/handler";
import { answersBy, listQuestions } from "@/lib/services/help";
import { getProfile } from "@/lib/services/users";

const query = z.object({ limit: z.coerce.number().int().min(1).max(50).default(30) });

/** The questions this cook asked and the answers they gave. */
export const GET = publicRoute<{ username: string }>(async ({ req, params, viewer }) => {
  const { limit } = readQuery(req, query);
  const profile = await getProfile(params.username, viewer?.id ?? null);
  if (!profile) throw notFound("User");
  if (profile.isBlocked) return { asked: [], answered: [] };
  const viewerId = viewer?.id ?? null;
  const [asked, answered] = await Promise.all([listQuestions({ viewerId, authorId: profile.id, limit }), answersBy(profile.id, viewerId, limit)]);
  return { asked: asked.items, answered };
});
