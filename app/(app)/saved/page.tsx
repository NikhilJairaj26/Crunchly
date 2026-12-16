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
    <div className="max-w-4xl">
      <h1 className="display text-[3rem] leading-[0.9] sm:text-[4rem]">Recipe box</h1>
      <p className="mt-3 mb-7 text-ink-2">The ones you keep meaning to make, and the ones you already did. Your shelves are private.</p>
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
      <nav aria-label="Shelves" className="scrollbar-none -mx-4 mb-6 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((t) => (
          <Link key={t.id} href={t.href} aria-current={active === t.id ? "page" : undefined} className={cn("chip", active === t.id && "chip-on")}>
            {t.label}
            <span className="font-medium tabular opacity-70">{t.count}</span>
          </Link>
        ))}
        <NewShelf />
      </nav>

      <section>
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
      <Empty title="No cooks in here yet" action={<Link href="/fridge" className={buttonClass("primary")}>Find something to cook</Link>}>
        Made something from here? Tap “I made this” on the recipe and it goes in the box, splashes and all.
      </Empty>
    );
  }
  if (isCustom) {
    const { items } = await collectionRecipes(viewerId, active);
    return items.length ? (
      <RecipeGrid initial={{ items, nextCursor: null }} source={`/me/collections/${active}`} signedIn />
    ) : (
      <Empty title="An empty shelf">Tap the bookmark on a recipe, then tick this shelf.</Empty>
    );
  }
  const page = await listSaved({ viewerId, limit: 18 });
  return page.items.length ? (
    <RecipeGrid initial={page} source="/me/saved" signedIn />
  ) : (
    <Empty title="Nothing put by" action={<Link href="/" className={buttonClass("primary")}>Browse recipes</Link>}>
      Tap the bookmark on any recipe to keep it here. You can sort them onto your own shelves too.
    </Empty>
  );
}
