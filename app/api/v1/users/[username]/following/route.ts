import { publicRoute, readQuery } from "@/lib/api/handler";
import { cursorQuery } from "@/lib/validation";
import { listConnections } from "@/lib/services/users";

export const GET = publicRoute<{ username: string }>(async ({ req, params, viewer }) => {
  const q = readQuery(req, cursorQuery);
  return listConnections({ username: params.username, kind: "following", viewerId: viewer?.id ?? null, ...q });
});
