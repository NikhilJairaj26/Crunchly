import { authedRoute } from "@/lib/api/handler";
import { unreadChats } from "@/lib/services/messages";
import { unreadCount } from "@/lib/services/notifications";

/** The numbers on the bell and on Messages. Polled by open tabs, so keep it cheap. */
export const GET = authedRoute(async ({ viewer }) => {
  const [notifications, messages] = await Promise.all([unreadCount(viewer.id), unreadChats(viewer.id)]);
  return { notifications, messages };
});
