"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { NotificationItem, Page } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/client/api";
import { refreshUnread, setUnread, useUnread } from "@/lib/client/unread";
import { timeAgo } from "@/lib/format";
import { GROUP_KEYS, NOTIFICATION_GROUPS, stackNotifications, whatHappened, whoDid, type NotificationGroup, type NotificationStack } from "@/lib/notifications";
import { cn } from "@/lib/cn";

function hrefFor({ type, latest: n }: NotificationStack) {
  if (type === "message") return `/messages/${n.actor.username}`;
  if (n.question) return `/help/${n.question.id}`;
  if (type === "follow" || !n.recipe) return `/u/${n.actor.username}`;
  return `/r/${n.recipe.slug}${type === "like" || type === "save" ? "" : "#comments"}`;
}

const EMPTY: Record<NotificationGroup | "all", [string, string]> = {
  all: ["All quiet", "When someone tastes your food or leaves a note, you'll hear about it here."],
  recipes: ["Nobody's been at your food yet", "Tastes, saves and notes on your recipes turn up here."],
  help: ["No answers yet", "Ask something in Kitchen help and the replies land here."],
  messages: ["No new messages", "When a cook writes to you, it shows up here."],
  people: ["No new faces", "You'll see it here when someone follows you."],
};

type Data = Page<NotificationItem>;

/** Notifications by group and by day. Used in the bell's panel and as the whole history on /activity. */
export function NotificationFeed({ initial, unread: initialUnread, panel, onNavigate }: { initial?: Data; unread: number; panel?: boolean; onNavigate?: () => void }) {
  const [group, setGroup] = useState<NotificationGroup | "all">("all");
  const [data, setData] = useState<Data | null>(initial ?? null);
  const [failed, setFailed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const unread = useUnread({ notifications: initialUnread, messages: 0 }).notifications;
  const request = useRef(0);

  async function load(next: NotificationGroup | "all", cursor?: string) {
    const mine = ++request.current;
    const q = new URLSearchParams({ limit: "40" });
    if (next !== "all") q.set("group", next);
    if (cursor) q.set("cursor", cursor);
    try {
      const page = await api<Data & { unread: number }>(`/notifications?${q}`);
      // A slower answer for a group that's no longer picked is dropped.
      if (mine !== request.current) return;
      setData((d) => (cursor && d ? { items: [...d.items, ...page.items], nextCursor: page.nextCursor } : page));
      setUnread({ notifications: page.unread });
      setFailed(false);
    } catch {
      if (mine === request.current) setFailed(true);
    }
  }

  const needsFirstLoad = !initial;
  useEffect(() => {
    // Deferred a tick, so the first paint is the skeleton.
    const id = needsFirstLoad ? setTimeout(() => void load("all")) : undefined;
    return () => clearTimeout(id);
  }, [needsFirstLoad]);

  function pick(next: NotificationGroup | "all") {
    setGroup(next);
    setData(null);
    void load(next);
  }

  async function markRead(ids?: string[]) {
    setData((d) => d && { ...d, items: d.items.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n)) });
    if (!ids) setUnread({ notifications: 0 });
    await api("/notifications/read", { method: "POST", json: ids ? { ids: ids.slice(0, 100) } : {}, keepalive: true }).catch(() => {});
    void refreshUnread();
  }

  const sections = data ? stackNotifications(data.items) : [];
  return (
    <div>
      <div className={cn("flex items-center gap-2", panel ? "mb-3" : "mb-6")}>
        <div role="group" aria-label="Show" className="scrollbar-none -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-1">
          {(["all", ...GROUP_KEYS] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={group === k}
              onClick={() => pick(k)}
              className={cn("chip h-9 px-3 text-sm", group === k && "chip-on")}
            >
              {k === "all" ? "All" : NOTIFICATION_GROUPS[k].label}
            </button>
          ))}
        </div>
      </div>

      {unread ? (
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-ink-2">
          <span>{unread === 1 ? "1 new" : `${unread} new`}</span>
          <button type="button" onClick={() => markRead()} className="py-1 font-semibold text-accent-text underline-offset-4 hover:underline">
            Mark all read
          </button>
        </div>
      ) : null}

      {failed ? (
        <div className="py-8 text-center">
          <p className="text-ink-2">These didn&apos;t load.</p>
          <Button variant="outline" className="mt-3" onClick={() => load(group)}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <div className="flex flex-col gap-3" aria-label="Loading">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : !data.items.length ? (
        <div className={cn("text-center", panel ? "px-4 py-10" : "py-16")}>
          <p className="display text-2xl">{EMPTY[group][0]}</p>
          <p className="mx-auto mt-2 max-w-xs text-ink-2">{EMPTY[group][1]}</p>
        </div>
      ) : (
        <div className={cn("flex flex-col", panel ? "gap-5" : "gap-9")}>
          {sections.map((s) => (
            <section key={s.label} aria-label={s.label}>
              <h2 className={cn("font-bold", panel ? "mb-0.5" : "mb-1 text-lg")}>{s.label}</h2>
              <ul className="-mx-2">
                {s.stacks.map((stack) => (
                  <li key={stack.key}>
                    <Row
                      stack={stack}
                      onOpen={() => {
                        if (!stack.read) void markRead(stack.ids);
                        onNavigate?.();
                      }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {data?.nextCursor && !panel ? (
        <Button
          variant="outline"
          className="mt-8"
          pending={loadingMore}
          onClick={async () => {
            setLoadingMore(true);
            await load(group, data.nextCursor!);
            setLoadingMore(false);
          }}
        >
          Show older
        </Button>
      ) : null}
    </div>
  );
}

function Row({ stack, onOpen }: { stack: NotificationStack; onOpen: () => void }) {
  const n = stack.latest;
  const { verb, target } = whatHappened(stack);
  const faces = stack.actors.slice(0, 3);
  return (
    <Link href={hrefFor(stack)} onClick={onOpen} className="flex gap-3 rounded-lg px-2 py-3 hover:bg-wash">
      <span className="flex h-10 w-13 shrink-0 items-center">
        {faces.map((a, i) => (
          <span key={a.id} className={cn("rounded-full shadow-[0_0_0_2px_var(--paper)]", i && (faces.length === 2 ? "-ml-4" : "-ml-5"))} style={{ zIndex: 3 - i }}>
            <Avatar name={a.name} username={a.username} image={a.image} size={faces.length === 1 ? 40 : 30} />
          </span>
        ))}
      </span>
      <span className="min-w-0 flex-1 leading-snug">
        <span className={stack.read ? "text-ink-2" : undefined}>
          <b className="font-semibold text-ink">{whoDid(stack.actors)}</b> {verb}
          {target ? (
            <>
              {" "}
              <b className="font-semibold text-ink">{target}</b>
            </>
          ) : null}
        </span>
        {n.excerpt ? <span className="mt-1 line-clamp-2 text-[1.05rem] leading-snug text-ink-2">{n.excerpt}</span> : null}
        <time dateTime={n.createdAt} className="mt-0.5 block text-sm text-ink-3" suppressHydrationWarning>
          {timeAgo(n.createdAt)}
        </time>
      </span>
      {n.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={n.photoUrl} alt="" className="size-14 shrink-0  bg-paper object-cover p-1 shadow-[0_0_0_1px_var(--line)]" />
      ) : null}
      {!stack.read ? (
        <span className="mt-2 size-2.5 shrink-0 rounded-full bg-beet">
          <span className="sr-only">New</span>
        </span>
      ) : null}
    </Link>
  );
}
