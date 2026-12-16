import type { Metadata } from "next";
import { Suspense } from "react";

import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationsList } from "@/components/user/notifications-list";
import { requireViewer } from "@/lib/session";
import { listNotifications, unreadCount } from "@/lib/services/notifications";

export const metadata: Metadata = { title: "Activity" };

export default function NotificationsPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="display mb-6 text-3xl">Activity</h1>
      <Suspense fallback={<Skeleton className="h-80" />}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const viewer = await requireViewer("/notifications");
  const [page, unread] = await Promise.all([listNotifications({ viewerId: viewer.id, limit: 50 }), unreadCount(viewer.id)]);
  if (!page.items.length) {
    return <Empty title="All quiet">Likes, comments and new followers show up here.</Empty>;
  }
  return <NotificationsList items={page.items} unread={unread} />;
}
