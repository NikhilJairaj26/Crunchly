import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { NotificationFeed } from "@/components/user/notification-feed";
import { requireViewer } from "@/lib/session";
import { listNotifications, unreadCount } from "@/lib/services/notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function ActivityPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="display mb-6 text-[3rem] leading-[0.9] sm:text-[4rem]">Notifications</h1>
      <Suspense fallback={<Skeleton className="h-80" />}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  const viewer = await requireViewer("/activity");
  const [page, unread] = await Promise.all([listNotifications({ viewerId: viewer.id, limit: 40 }), unreadCount(viewer.id)]);
  return <NotificationFeed initial={page} unread={unread} />;
}
