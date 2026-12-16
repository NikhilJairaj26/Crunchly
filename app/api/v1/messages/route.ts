import { authedRoute } from "@/lib/api/handler";
import { listChats } from "@/lib/services/messages";

export const GET = authedRoute(async ({ viewer }) => ({ items: await listChats(viewer.id) }));
