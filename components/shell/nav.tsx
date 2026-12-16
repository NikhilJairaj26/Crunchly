"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellSimple,
  BookmarkSimple,
  House,
  MagnifyingGlass,
  ChatsCircle,
  Plus,
  UserCircle,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";

import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { PotIcon } from "./pot-icon";
import { MadeBy } from "./made-by";
import { AccountMenu } from "./account-menu";
import { FridgeIcon } from "./fridge-icon";

export type NavViewer = { username: string; name: string; image: string | null; unread: number } | null;

type Icon = (p: { size?: number; weight?: "regular" | "fill" }) => React.ReactNode;
type Item = { href: string; label: string; icon: Icon; match?: (p: string) => boolean; badge?: number };

function items(viewer: NavViewer): Item[] {
  const base: Item[] = [
    { href: "/", label: "Feed", icon: House as Icon, match: (p) => p === "/" },
    { href: "/fridge", label: "Fridge", icon: FridgeIcon },
    { href: "/help", label: "Kitchen help", icon: ChatsCircle as Icon },
    { href: "/search", label: "Search", icon: MagnifyingGlass as Icon },
  ];
  if (!viewer) return base;
  return [
    ...base,
    { href: "/notifications", label: "Activity", icon: BellSimple as Icon, badge: viewer.unread },
    { href: "/saved", label: "Recipe box", icon: BookmarkSimple as Icon },
    { href: `/u/${viewer.username}`, label: "Profile", icon: UserCircle as Icon },
  ];
}

function isActive(item: Item, pathname: string) {
  return item.match ? item.match(pathname) : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1 left-4 min-w-[1.15rem] rounded-full bg-beet px-1 text-center text-[0.68rem] leading-[1.15rem] font-bold text-white tabular">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> unread</span>
    </span>
  );
}

export function SideNav({ viewer }: { viewer: NavViewer }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col px-4 py-6 lg:flex">
      <Link href="/" className="mb-8 px-3" aria-label="CrunchLy home">
        <Logo />
      </Link>
      <ul className="flex flex-col gap-1">
        {items(viewer).map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3.5 rounded-lg px-3 py-2.5 text-[1.05rem] transition-colors",
                  active ? "font-semibold text-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                <span className="relative">
                  <Icon size={24} weight={active ? "fill" : "regular"} />
                  <Badge count={item.badge} />
                </span>
                <span className={active ? "marker" : undefined}>{item.label}</span>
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
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink/10 bg-counter/90 px-4 backdrop-blur lg:hidden">
      <Link href="/" aria-label="CrunchLy home">
        <Logo className="[&_svg]:size-7 [&_span]:text-[1.35rem]" />
      </Link>
      {viewer ? (
        <div className="flex items-center gap-1">
          <Link href="/search" aria-label="Search" className="rounded-lg p-2 text-ink-2 hover:bg-wash">
            <MagnifyingGlass size={22} />
          </Link>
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

export function TabBar({ viewer }: { viewer: NavViewer }) {
  const pathname = usePathname();
  const list = items(viewer);
  const tabs = viewer
    ? [list[0], list[1], { href: "/new", label: "New recipe", icon: Plus as Icon } as Item, list[2], list[4]]
    : list;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-counter/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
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
                  <span className={cn("relative", active ? "text-ink" : "text-ink-3")}>
                    <Icon size={26} weight={active ? "fill" : "regular"} />
                    <Badge count={item.badge} />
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
