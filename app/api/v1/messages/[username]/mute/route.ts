import { authedRoute } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { muteChat } from "@/lib/services/messages";

type P = { username: string };

export const PUT = authedRoute<P>(async ({ params, viewer }) => muteChat(viewer.id, params.username, true), { limit: limits.write });
export const DELETE = authedRoute<P>(async ({ params, viewer }) => muteChat(viewer.id, params.username, false), { limit: limits.write });
