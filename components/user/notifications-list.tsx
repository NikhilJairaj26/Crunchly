"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { NotificationItem } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { api } from "@/lib/client/api";
import { timeAgo } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { cn } from "@/lib/cn";

const ORDER: Record<NotificationItem["type"], string> = {
  like: "Tasted",
  comment: "Note",
  reply: "Reply",
  follow: "New regular",
  made: "Cooked it",
  answer: "Answer",
  solved: "It worked",
};

function line(n: NotificationItem) {
  switch (n.type) {
    case "like":
      return <>stamped <b className="font-semibold">{n.recipe?.title}</b> as tasted</>;
    case "comment":
      return <>left a note on <b className="font-semibold">{n.recipe?.title}</b></>;
    case "reply":
      return <>replied to you on <b className="font-semibold">{n.recipe?.title}</b></>;
    case "follow":
      return <>follows your kitchen now</>;
    case "made":
      return <>cooked your <b className="font-semibold">{n.recipe?.title}</b></>;
    case "answer":
      return <>answered <b className="font-semibold">{n.question?.title}</b></>;
    case "solved":
      return <>said your answer worked on <b className="font-semibold">{n.question?.title}</b></>;
  }
}

/** Activity as kitchen order tickets clipped to a rail. */
export function NotificationsList({ items, unread }: { items: NotificationItem[]; unread: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!unread) return;
    // Mark as read once seen, then refresh the badge in the nav.
    api("/notifications/read", { method: "POST", json: {} }).then(() => router.refresh()).catch(() => {});
  }, [unread, router]);

  return (
    <div className="relative">
      <ul className="flex flex-col gap-5">
        {items.map((n) => {
          const href = n.question
            ? `/help/${n.question.id}`
            : n.type === "follow" || !n.recipe
              ? `/u/${n.actor.username}`
              : `/r/${n.recipe.slug}${n.type === "like" ? "" : n.type === "made" ? "#cooked" : "#comments"}`;
          return (
            <li key={n.id} className="drop-shadow-[0_6px_10px_rgb(23_35_26/0.12)]" style={{ transform: `rotate(${tiltFor(n.id)})` }}>
              <Link href={href} className="ticket block px-5 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center justify-between border-b border-dashed border-line pb-2 text-sm">
                  <span className={cn("font-hand text-lg leading-none", n.read ? "text-ink-2" : "text-stamp")}>{ORDER[n.type]}</span>
                  <time dateTime={n.createdAt} className="text-ink-3 tabular">
                    {timeAgo(n.createdAt)}
                  </time>
                </div>
                <div className="flex gap-3 pt-3">
                  <Avatar name={n.actor.name} username={n.actor.username} image={n.actor.image} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug">
                      <span className="font-semibold">{n.actor.name}</span> {line(n)}
                    </p>
                    {n.excerpt ? <p className="font-hand mt-1.5 line-clamp-2 text-[1.1rem] leading-snug text-ink-2">“{n.excerpt}”</p> : null}
                  </div>
                  {n.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={n.photoUrl} alt="" className="size-16 shrink-0 rotate-2 bg-wash object-cover p-1 shadow-[0_0_0_1px_var(--line)]" />
                  ) : null}
                  {!n.read ? <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-stamp" aria-label="New" /> : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
