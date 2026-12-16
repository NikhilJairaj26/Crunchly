import { authedRoute, readQuery } from "@/lib/api/handler";
import { cursorQuery } from "@/lib/validation";
import { listNotifications, unreadCount } from "@/lib/services/notifications";

export const GET = authedRoute(async ({ req, viewer }) => {
  const [page, unread] = await Promise.all([
    listNotifications({ viewerId: viewer.id, ...readQuery(req, cursorQuery) }),
    unreadCount(viewer.id),
  ]);
  return { ...page, unread };
});
