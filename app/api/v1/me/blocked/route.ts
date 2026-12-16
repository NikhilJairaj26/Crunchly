import { authedRoute } from "@/lib/api/handler";
import { blockedUsers } from "@/lib/services/users";

export const GET = authedRoute(async ({ viewer }) => ({ items: await blockedUsers(viewer.id) }));
