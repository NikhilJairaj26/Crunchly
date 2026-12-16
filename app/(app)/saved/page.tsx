import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { GridSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { CookLogWall } from "@/components/recipe/cook-log-wall";
import { ShelfActions, NewShelf } from "@/components/box/shelf-actions";
import { buttonClass } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { cn } from "@/lib/cn";
import { requireViewer } from "@/lib/session";
import { boxCounts, collectionRecipes, listCollections } from "@/lib/services/collections";
import { listCooksBy } from "@/lib/services/cook-log";
import { listSaved } from "@/lib/services/recipes";

export const metadata: Metadata = { title: "Recipe box", robots: { index: false } };

type Props = { searchParams: Promise<{ shelf?: string }> };

export default function RecipeBoxPage({ searchParams }: Props) {
  return (
    <div className="max-w-6xl">
      <h1 className="display text-[2.5rem] leading-none">Recipe box</h1>
      <p className="mt-2 mb-8 text-ink-2">Everything you&apos;ve saved and cooked, sorted the way you like. Only you can see this.</p>
      <Suspense fallback={<GridSkeleton />}>
        <Box searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Box({ searchParams }: Props) {
  const viewer = await requireViewer("/saved");
  const { shelf = "saved" } = await searchParams;
  const [counts, shelves] = await Promise.all([boxCounts(viewer.id), listCollections(viewer.id)]);
  const current = shelves.find((s) => s.id === shelf);
  const active = current ? current.id : shelf === "cooked" ? "cooked" : "saved";

  const tabs = [
    { id: "saved", label: "Saved", count: counts.saved, href: "/saved" },
    { id: "cooked", label: "Cooked", count: counts.cooked, href: "/saved?shelf=cooked" },
    ...shelves.map((s) => ({ id: s.id, label: s.name, count: s.count, href: `/saved?shelf=${s.id}` })),
  ];

  return (
    <div>
      {/* Divider tabs sticking up out of the box, like an index-card file. */}
      <nav aria-label="Shelves" className="scrollbar-none -mx-4 flex items-end gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={active === t.id ? "page" : undefined}
            className={cn(
              "relative flex shrink-0 items-baseline gap-2 rounded-t-xl px-4 pt-2.5 pb-2 transition-colors",
              active === t.id ? "z-10 bg-card-stock pb-3 shadow-[0_-1px_0_var(--paper-edge),-1px_0_0_var(--paper-edge),1px_0_0_var(--paper-edge)]" : "bg-wash text-ink-2 hover:bg-wash-2 hover:text-ink",
            )}
          >
            <span className="font-hand text-[1.15rem] leading-none">{t.label}</span>
            <span className="text-xs tabular text-ink-3">{t.count}</span>
          </Link>
        ))}
        <NewShelf />
      </nav>

      <section className="relative rounded-tr-xl rounded-b-xl bg-card-stock px-4 py-6 shadow-[0_0_0_1px_var(--paper-edge),0_24px_40px_-30px_var(--paper-shadow)] sm:px-7 sm:py-8">
        {current ? <ShelfActions id={current.id} name={current.name} /> : null}
        <Shelf viewerId={viewer.id} active={active} isCustom={Boolean(current)} />
      </section>
    </div>
  );
}

async function Shelf({ viewerId, active, isCustom }: { viewerId: string; active: string; isCustom: boolean }) {
  if (active === "cooked") {
    const logs = await listCooksBy(viewerId, viewerId, 48);
    return logs.length ? (
      <CookLogWall logs={logs} />
    ) : (
      <Empty title="Nothing cooked yet" action={<Link href="/fridge" className={buttonClass("primary")}>Find something to cook</Link>}>
        When you make someone&apos;s recipe, tap “I made this” on it. Your cooks collect here.
      </Empty>
    );
  }
  if (isCustom) {
    const { items } = await collectionRecipes(viewerId, active);
    return items.length ? (
      <RecipeGrid initial={{ items, nextCursor: null }} source={`/me/collections/${active}`} signedIn />
    ) : (
      <Empty title="This shelf is empty">Tap the bookmark on any recipe and tick this shelf to add it here.</Empty>
    );
  }
  const page = await listSaved({ viewerId, limit: 18 });
  return page.items.length ? (
    <RecipeGrid initial={page} source="/me/saved" signedIn />
  ) : (
    <Empty title="Nothing saved yet" action={<Link href="/" className={buttonClass("primary")}>Browse recipes</Link>}>
      Tap the bookmark on any recipe to keep it here. You can sort them onto your own shelves too.
    </Empty>
  );
}
