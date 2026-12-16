"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookmarkSimple,
  House,
  MagnifyingGlass,
  ChatsCircle,
  EnvelopeSimple,
  Plus,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";

import { buttonClass } from "@/components/ui/button";
import { usePollUnread, useUnread } from "@/lib/client/unread";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { PotIcon } from "./pot-icon";
import { MadeBy } from "./made-by";
import { AccountMenu } from "./account-menu";
import { Bell } from "./bell";
import { CountBadge } from "./count-badge";
import { FridgeIcon } from "./fridge-icon";

export type NavViewer = { username: string; name: string; image: string | null; unread: number; messages: number; admin: boolean } | null;

type Icon = (p: { size?: number; weight?: "regular" | "fill" }) => React.ReactNode;
type Item = { href: string; label: string; icon: Icon; match?: (p: string) => boolean; badge?: number };

function useItems(viewer: NavViewer): Item[] {
  const { messages } = useUnread({ notifications: 0, messages: viewer?.messages ?? 0 });
  const base: Item[] = [
    { href: "/", label: "Feed", icon: House as Icon, match: (p) => p === "/" },
    { href: "/fridge", label: "Fridge", icon: FridgeIcon },
    { href: "/help", label: "Kitchen help", icon: ChatsCircle as Icon },
    { href: "/search", label: "Search", icon: MagnifyingGlass as Icon },
  ];
  if (!viewer) return base;
  return [
    ...base,
    { href: "/messages", label: "Messages", icon: EnvelopeSimple as Icon, badge: messages },
    { href: "/saved", label: "Recipe box", icon: BookmarkSimple as Icon },
  ];
}

function isActive(item: Item, pathname: string) {
  return item.match ? item.match(pathname) : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function SideNav({ viewer }: { viewer: NavViewer }) {
  const pathname = usePathname();
  const list = useItems(viewer);
  return (
    <nav aria-label="Main" className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col px-4 py-6 lg:flex">
      <Link href="/" className="mb-8 px-3" aria-label="CrunchLy home">
        <Logo />
      </Link>
      <ul className="flex flex-col gap-1">
        {list.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3.5 rounded-[0.625rem] px-3 py-2.5 text-[1.1rem] font-medium transition-colors",
                  active ? "font-bold" : "hover:bg-wash",
                )}
              >
                <span className="relative">
                  <Icon size={24} weight={active ? "fill" : "regular"} />
                  <CountBadge count={item.badge} />
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 px-1">
        {viewer ? (
          <Link href="/new" className={buttonClass("primary", "lg", "group w-full justify-center")}>
            <PotIcon />
            New recipe
          </Link>
        ) : (
          <div className="flex flex-col gap-2">
            <Link href="/signup" className={buttonClass("primary", "lg", "w-full justify-center")}>
              Join CrunchLy
            </Link>
            <Link href="/login" className={buttonClass("outline", "lg", "w-full justify-center")}>
              Log in
            </Link>
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-4 px-1">
        {viewer ? <AccountMenu viewer={viewer} /> : null}
        <MadeBy />
      </div>
    </nav>
  );
}

export function TopBar({ viewer }: { viewer: NavViewer }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-counter/95 px-4 backdrop-blur lg:hidden">
      <Link href="/" aria-label="CrunchLy home">
        <Logo className="[&_svg]:size-7 [&_span]:text-[1.35rem]" />
      </Link>
      {viewer ? (
        <div className="flex items-center gap-1">
          <Link href="/search" aria-label="Search" className="flex size-11 items-center justify-center rounded-full hover:bg-wash">
            <MagnifyingGlass size={23} />
          </Link>
          <Bell unread={viewer.unread} />
          <AccountMenu viewer={viewer} compact />
        </div>
      ) : (
        <Link href="/login" className={buttonClass("secondary", "sm")}>
          <SignIn size={18} />
          Log in
        </Link>
      )}
    </header>
  );
}

/** Desktop: the bell floats at the top right of every page. */
export function DeskBell({ viewer }: { viewer: NavViewer }) {
  usePollUnread();
  if (!viewer) return null;
  return (
    <div className="pointer-events-none sticky top-0 z-30 hidden h-0 justify-end px-6 lg:flex">
      <Bell unread={viewer.unread} className="pointer-events-auto mt-6 h-11" />
    </div>
  );
}

export function TabBar({ viewer }: { viewer: NavViewer }) {
  const pathname = usePathname();
  const list = useItems(viewer);
  const tabs = viewer
    ? [list[0], list[1], { href: "/new", label: "New recipe", icon: Plus as Icon } as Item, list[2], list[4]]
    : list;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-counter/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto flex max-w-md items-center justify-around">
        {tabs.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          const isCreate = item.href === "/new";
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                className="relative flex h-14 w-14 items-center justify-center"
              >
                {isCreate ? (
                  <span className="group flex size-11 items-center justify-center rounded-xl bg-accent text-accent-ink">
                    <PotIcon className="text-[1.45rem]" />
                  </span>
                ) : (
                  <span className={cn("relative", "text-ink")}>
                    <Icon size={26} weight={active ? "fill" : "regular"} />
                    <CountBadge count={item.badge} />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
