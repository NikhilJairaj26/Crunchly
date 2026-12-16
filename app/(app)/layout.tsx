import { Suspense, cache } from "react";

import { DeskBell, SideNav, TabBar, TopBar, type NavViewer } from "@/components/shell/nav";
import { MadeBy } from "@/components/shell/made-by";
import { currentViewer } from "@/lib/session";
import { unreadChats } from "@/lib/services/messages";
import { getSettings } from "@/lib/services/settings";
import { unreadCount } from "@/lib/services/notifications";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const loadNavViewer = cache(async (): Promise<NavViewer> => {
  const viewer = await currentViewer();
  if (!viewer) return null;
  const [row, unread, messages] = await Promise.all([
    db.query.user.findFirst({ where: eq(user.id, viewer.id), columns: { image: true, username: true, name: true, role: true } }),
    unreadCount(viewer.id),
    unreadChats(viewer.id),
  ]);
  return { username: row?.username ?? "", name: row?.name ?? viewer.name, image: row?.image ?? null, unread, messages, admin: row?.role === "admin" };
});

async function Navs({ part }: { part: "side" | "top" | "bell" | "tabs" }) {
  const viewer = await loadNavViewer();
  if (part === "side") return <SideNav viewer={viewer} />;
  if (part === "bell") return <DeskBell viewer={viewer} />;
  if (part === "top") return <TopBar viewer={viewer} />;
  return <TabBar viewer={viewer} />;
}

async function Notice() {
  const { notice } = await getSettings();
  return notice ? <p className="bg-haldi px-4 py-2.5 text-center font-semibold text-haldi-ink">{notice}</p> : null;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
    <Suspense fallback={null}>
      <Notice />
    </Suspense>
    <div className="mx-auto flex max-w-[1240px]">
      <Suspense fallback={<div className="hidden w-60 shrink-0 lg:block" />}>
        <Navs part="side" />
      </Suspense>
      <div className="relative min-w-0 flex-1">
        <Suspense fallback={<div className="h-14 border-b border-line lg:hidden" />}>
          <Navs part="top" />
        </Suspense>
        <Suspense fallback={null}>
          <Navs part="bell" />
        </Suspense>
        <main id="main" className="px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-7 lg:pb-16">
          {children}
        </main>
        <footer className="px-4 pb-28 sm:px-6 lg:hidden">
          <MadeBy />
        </footer>
      </div>
      <Suspense fallback={null}>
        <Navs part="tabs" />
      </Suspense>
    </div>
    </>
  );
}
