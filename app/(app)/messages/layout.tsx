import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ChatList } from "@/components/messages/chat-list";
import { Skeleton } from "@/components/ui/skeleton";
import { listChats } from "@/lib/services/messages";
import { currentViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Messages" };

async function Chats() {
  const viewer = await currentViewer();
  if (!viewer) redirect("/login?next=/messages");
  return <ChatList initial={await listChats(viewer.id)} />;
}

/** The list and the chat side by side on a desktop; one at a time on a phone. */
export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:flex lg:h-[calc(100dvh-5.75rem)]">
      <Suspense fallback={<Skeleton className="hidden h-full w-[19rem] shrink-0 lg:block" />}>
        <Chats />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
