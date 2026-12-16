"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { NotificationItem } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { api } from "@/lib/client/api";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/cn";

function sentence(n: NotificationItem) {
  switch (n.type) {
    case "like":
      return <>liked <b className="font-semibold">{n.recipe?.title}</b></>;
    case "comment":
      return <>commented on <b className="font-semibold">{n.recipe?.title}</b></>;
    case "reply":
      return <>replied to you on <b className="font-semibold">{n.recipe?.title}</b></>;
    case "follow":
      return <>started following you</>;
  }
}

export function NotificationsList({ items, unread }: { items: NotificationItem[]; unread: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!unread) return;
    // Mark as read once seen, then refresh the badge in the nav.
    api("/notifications/read", { method: "POST", json: {} }).then(() => router.refresh()).catch(() => {});
  }, [unread, router]);

  return (
    <ul className="flex flex-col">
      {items.map((n) => {
        const href = n.type === "follow" || !n.recipe ? `/u/${n.actor.username}` : `/r/${n.recipe.slug}${n.type === "like" ? "" : "#comments"}`;
        return (
          <li key={n.id}>
            <Link href={href} className={cn("flex gap-3 rounded-2xl px-3 py-3.5 hover:bg-wash", !n.read && "bg-saffron/10")}>
              <Avatar name={n.actor.name} username={n.actor.username} image={n.actor.image} size={42} />
              <div className="min-w-0 flex-1">
                <p className="leading-snug">
                  <span className="font-semibold">{n.actor.name}</span> {sentence(n)}
                  <time dateTime={n.createdAt} className="ml-2 text-sm text-ink-3">
                    {timeAgo(n.createdAt)}
                  </time>
                </p>
                {n.excerpt ? <p className="mt-1 line-clamp-2 text-ink-2">“{n.excerpt}”</p> : null}
              </div>
              {!n.read ? <span className="mt-2 size-2.5 shrink-0 rounded-full bg-beet" aria-label="Unread" /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
