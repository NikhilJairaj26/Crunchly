import { authedRoute, readJson, readQuery } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { getChat, sendMessage } from "@/lib/services/messages";
import { chatQuery, messageInput } from "@/lib/validation";

type P = { username: string };

/** The chat with this cook. `?since=` for what changed, `?before=` for older messages. */
export const GET = authedRoute<P>(async ({ req, params, viewer }) => getChat(viewer.id, params.username, readQuery(req, chatQuery)));

export const POST = authedRoute<P>(async ({ req, params, viewer }) => sendMessage(viewer.id, params.username, await readJson(req, messageInput)), { limit: limits.message });
