"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookmarkSimple, CaretUpDown, GearSix, PencilSimple, ShieldCheck, SignOut, UserCircle } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { authClient } from "@/lib/client/auth-client";
import { setUnread } from "@/lib/client/unread";
import { cn } from "@/lib/cn";
import type { NavViewer } from "./nav";

/** Your account: who you're signed in as, with Settings and Log out. Opens upwards from the sidebar, downwards from the top bar. */
export function AccountMenu({ viewer, compact }: { viewer: NonNullable<NavViewer>; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function logOut() {
    setOpen(false);
    await authClient.signOut();
    setUnread(null);
    router.push("/");
    router.refresh();
  }

  const item = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] text-ink hover:bg-wash";
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={compact ? "Account" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl text-left transition-colors hover:bg-wash",
          compact ? "p-1" : "px-2 py-2",
        )}
      >
        <Avatar name={viewer.name} username={viewer.username} image={viewer.image} size={compact ? 30 : 36} />
        {compact ? null : (
          <>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold text-ink">{viewer.name}</span>
              <span className="block truncate text-sm text-ink-2">@{viewer.username}</span>
            </span>
            <CaretUpDown size={16} className="text-ink-3" aria-hidden />
          </>
        )}
      </button>
      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute z-40 w-60 rounded-xl bg-paper p-1.5 shadow-[0_0_0_1px_var(--line),0_20px_40px_-18px_var(--shadow)]",
            compact ? "top-[calc(100%+0.5rem)] right-0" : "bottom-[calc(100%+0.5rem)] left-0",
          )}
        >
          <p className="px-3 pt-2 pb-2.5 text-xs text-ink-3">Signed in as @{viewer.username}</p>
          <Link role="menuitem" href={`/u/${viewer.username}`} onClick={() => setOpen(false)} className={item}>
            <UserCircle size={20} />
            Your profile
          </Link>
          {/* On a phone the tabs are full, so the Recipe box lives here. */}
          {compact ? (
            <Link role="menuitem" href="/saved" onClick={() => setOpen(false)} className={item}>
              <BookmarkSimple size={20} />
              Recipe box
            </Link>
          ) : null}
          <Link role="menuitem" href="/profile/edit" onClick={() => setOpen(false)} className={item}>
            <PencilSimple size={20} />
            Edit profile
          </Link>
          <Link role="menuitem" href="/settings" onClick={() => setOpen(false)} className={item}>
            <GearSix size={20} />
            Settings
          </Link>
          {viewer.admin ? (
            <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className={item}>
              <ShieldCheck size={20} />
              Admin
            </Link>
          ) : null}
          <div className="my-1 border-t border-line" />
          <button role="menuitem" type="button" onClick={logOut} className={cn(item, "w-full")}>
            <SignOut size={20} />
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
