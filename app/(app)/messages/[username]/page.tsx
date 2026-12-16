import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Chat } from "@/components/messages/chat";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/errors";
import { env } from "@/lib/env";
import { getChat } from "@/lib/services/messages";
import { currentViewer } from "@/lib/session";

type Props = { params: Promise<{ username: string }> };

export default function ChatPage({ params }: Props) {
  return (
    // On a phone the chat fills the space between the top bar and the tabs.
    <div className="fixed inset-x-0 top-14 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 bg-counter lg:static lg:h-full">
      <Suspense fallback={<Skeleton className="m-4 h-12 lg:mt-0" />}>
        <ChatView params={params} />
      </Suspense>
    </div>
  );
}

async function ChatView({ params }: Props) {
  const { username } = await params;
  const viewer = await currentViewer();
  if (!viewer) redirect(`/login?next=/messages/${encodeURIComponent(username)}`);
  const chat = await getChat(viewer.id, username).catch((e) => {
    if (e instanceof ApiError) return null;
    throw e;
  });
  if (!chat) notFound();
  return <Chat key={chat.with.id} initial={chat} uploadsEnabled={Boolean(env.cloudinary)} />;
}
