import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { GridSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { buttonClass } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { requireViewer } from "@/lib/session";
import { listSaved } from "@/lib/services/recipes";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <div className="max-w-6xl">
      <h1 className="display mb-8 text-3xl">Saved recipes</h1>
      <Suspense fallback={<GridSkeleton />}>
        <Saved />
      </Suspense>
    </div>
  );
}

async function Saved() {
  const viewer = await requireViewer("/saved");
  const page = await listSaved({ viewerId: viewer.id, limit: 18 });
  if (!page.items.length) {
    return (
      <Empty title="Nothing saved yet" action={<Link href="/" className={buttonClass("primary")}>Browse recipes</Link>}>
        Tap the bookmark on any recipe to keep it here for later.
      </Empty>
    );
  }
  return <RecipeGrid initial={page} source="/me/saved" signedIn />;
}
