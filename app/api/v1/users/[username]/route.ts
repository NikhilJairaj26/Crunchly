import { publicRoute } from "@/lib/api/handler";
import { notFound } from "@/lib/api/errors";
import { getProfile } from "@/lib/services/users";

export const GET = publicRoute<{ username: string }>(async ({ params, viewer }) => {
  const profile = await getProfile(params.username, viewer?.id ?? null);
  if (!profile) throw notFound("User");
  return profile;
});
