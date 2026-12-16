import { publicRoute, readQuery } from "@/lib/api/handler";
import { notFound } from "@/lib/api/errors";
import { cursorQuery } from "@/lib/validation";
import { listByAuthor } from "@/lib/services/recipes";
import { getProfile } from "@/lib/services/users";

export const GET = publicRoute<{ username: string }>(async ({ req, params, viewer }) => {
  const q = readQuery(req, cursorQuery);
  const profile = await getProfile(params.username, viewer?.id ?? null);
  if (!profile) throw notFound("User");
  return listByAuthor({ authorId: profile.id, viewerId: viewer?.id ?? null, ...q });
});
