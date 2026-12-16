import { authedRoute } from "@/lib/api/handler";
import { unreadCount } from "@/lib/services/notifications";

/** The numbers on the bell. Polled by open tabs, so keep it to one cheap query. */
export const GET = authedRoute(async ({ viewer }) => ({ notifications: await unreadCount(viewer.id) }));
