import { z } from "zod";

import { notFound } from "@/lib/api/errors";
import { publicRoute, readQuery } from "@/lib/api/handler";
import { listCooksBy } from "@/lib/services/cook-log";
import { getProfile } from "@/lib/services/users";

const query = z.object({ limit: z.coerce.number().int().min(1).max(200).default(30) });

/** What this cook has made from other people's recipes. */
export const GET = publicRoute<{ username: string }>(async ({ req, params, viewer }) => {
  const { limit } = readQuery(req, query);
  const profile = await getProfile(params.username, viewer?.id ?? null);
  if (!profile) throw notFound("User");
  return { items: profile.isBlocked ? [] : await listCooksBy(profile.id, viewer?.id ?? null, limit) };
});
