"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell as BellIcon } from "@phosphor-icons/react";

import { NotificationFeed } from "@/components/user/notification-feed";
import { useUnread } from "@/lib/client/unread";
import { cn } from "@/lib/cn";
import { CountBadge } from "./count-badge";

/** The bell at the top right. Opens a panel with the latest; /activity has all of it. */
export function Bell({ unread: initial, className }: { unread: number; className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const unread = useUnread({ notifications: initial, messages: 0 }).notifications;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={cn("sm:relative", className)}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
        className={cn("relative flex size-11 items-center justify-center rounded-full transition-colors hover:bg-wash lg:bg-wash lg:hover:bg-wash-2", open && "bg-wash")}
      >
        <BellIcon size={23} weight={open ? "fill" : "regular"} />
        <CountBadge count={unread} className="top-0.5 right-0 left-auto" />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute inset-x-2 top-[calc(100%+0.4rem)] z-40 flex max-h-[min(38rem,calc(100dvh-9rem))] flex-col rounded-xl bg-paper shadow-[0_0_0_1px_var(--line),0_24px_48px_-18px_var(--shadow)] sm:right-0 sm:left-auto sm:w-[25rem]"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-4">
            <NotificationFeed panel unread={initial} onNavigate={() => setOpen(false)} />
          </div>
          <Link href="/activity" onClick={() => setOpen(false)} className="border-t border-line px-4 py-3 text-center text-sm font-semibold hover:bg-wash">
            See everything
          </Link>
        </div>
      ) : null}
    </div>
  );
}
