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
    <div className="max-w-xl">
      <h1 className="display mb-1 text-3xl">Activity</h1>
      <p className="mb-8 text-ink-2">Tickets from your kitchen: who tasted, noted and followed.</p>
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
    return <Empty title="No tickets yet">When someone tastes your recipe, leaves a note or follows you, it lands here.</Empty>;
  }
  return <NotificationsList items={page.items} unread={unread} />;
}
