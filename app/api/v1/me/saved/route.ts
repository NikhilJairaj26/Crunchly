import { authedRoute, readQuery } from "@/lib/api/handler";
import { cursorQuery } from "@/lib/validation";
import { listSaved } from "@/lib/services/recipes";

export const GET = authedRoute(async ({ req, viewer }) => listSaved({ viewerId: viewer.id, ...readQuery(req, cursorQuery) }));
