import { authedRoute } from "@/lib/api/handler";
import { readChat } from "@/lib/services/messages";

export const POST = authedRoute<{ username: string }>(async ({ params, viewer }) => readChat(viewer.id, params.username));
