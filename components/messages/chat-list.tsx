"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, BellSlash } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { api } from "@/lib/client/api";
import { onChatsChanged } from "@/lib/client/chats";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { ChatSummary } from "@/lib/types";

/** Everyone you talk to. Requests sit behind their own line so strangers don't crowd your friends. */
export function ChatList({ initial }: { initial: ChatSummary[] }) {
  const pathname = usePathname();
  const [chats, setChats] = useState(initial);
  const [showRequests, setShowRequests] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await api<{ items: ChatSummary[] }>("/messages").catch(() => null);
      if (r) setChats(r.items);
    };
    const id = setInterval(load, 15_000);
    const off = onChatsChanged(load);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(id);
      off();
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  const requests = chats.filter((c) => c.request);
  const inRequests = showRequests && requests.length > 0;
  const shown = inRequests ? requests : chats.filter((c) => !c.request);
  const freshRequests = requests.filter((c) => c.unread && !c.muted).length;

  return (
    <div className={cn("flex min-h-0 flex-col lg:flex lg:w-[19rem] lg:shrink-0 lg:border-r lg:border-line lg:pr-5", pathname !== "/messages" && "hidden")}>
      <h1 className="display text-[3rem] leading-[0.9] lg:text-[2.2rem]">{inRequests ? "Requests" : "Messages"}</h1>
      {inRequests ? (
        <button type="button" onClick={() => setShowRequests(false)} className="mt-4 inline-flex w-fit items-center gap-1.5 font-semibold text-ink-2 hover:text-ink">
          <ArrowLeft size={18} /> All messages
        </button>
      ) : requests.length ? (
        <button type="button" onClick={() => setShowRequests(true)} className="mt-4 flex items-center justify-between rounded-xl bg-wash px-4 py-3 text-left font-bold hover:bg-wash-2">
          {requests.length === 1 ? "1 request" : `${requests.length} requests`}
          <span className={cn("text-sm", freshRequests ? "text-beet" : "font-medium text-ink-2")}>{freshRequests ? `${freshRequests} new` : "From cooks you don't follow"}</span>
        </button>
      ) : null}

      {shown.length ? (
        <ul className="-mx-2 mt-4 min-h-0 flex-1 overflow-y-auto">
          {shown.map((c) => {
            const active = pathname === `/messages/${c.with.username}`;
            const fresh = c.unread > 0 && !active;
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.with.username}`} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-2 py-2.5", active ? "bg-wash" : "hover:bg-wash")}>
                  <Avatar name={c.with.name} username={c.with.username} image={c.with.image} size={48} />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-bold">{c.with.name}</span>
                      <time dateTime={c.last.createdAt} suppressHydrationWarning className="shrink-0 text-sm text-ink-2">
                        {timeAgo(c.last.createdAt)}
                      </time>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className={cn("min-w-0 flex-1 truncate", fresh ? "font-semibold" : "text-ink-2")}>
                        {c.last.mine ? "You: " : ""}
                        {c.last.text}
                      </span>
                      {c.muted ? <BellSlash size={15} className="shrink-0 text-ink-3" aria-label="Muted" /> : null}
                      {fresh ? (
                        <span className={cn("min-w-5 shrink-0 rounded-full px-1.5 text-center text-xs leading-5 font-bold tabular", c.muted ? "bg-wash-2" : "bg-beet text-paper")}>
                          {c.unread}
                          <span className="sr-only"> new</span>
                        </span>
                      ) : null}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 text-pretty text-ink-2 lg:pr-4">
          No chats yet. Open a cook&apos;s profile and tap Message, or send a recipe to someone with its share button.
        </p>
      )}
    </div>
  );
}
