import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { RecipeCard } from "@/components/recipe/card";
import { GridSkeleton } from "@/components/recipe/grid";
import { SearchBox } from "@/components/search/search-box";
import { UserRow } from "@/components/user/user-row";
import { Empty } from "@/components/ui/empty";
import { currentViewer } from "@/lib/session";
import { popularTags, searchRecipes } from "@/lib/services/recipes";
import { searchUsers, suggestedCooks } from "@/lib/services/users";

export const metadata: Metadata = { title: "Search" };

type Props = { searchParams: Promise<{ q?: string }> };

export default function SearchPage({ searchParams }: Props) {
  return (
    <div className="max-w-6xl">
      <Suspense fallback={<div className="h-14 rounded-full bg-wash" />}>
        <Box searchParams={searchParams} />
      </Suspense>
      <div className="mt-10">
        <Suspense fallback={<GridSkeleton count={3} />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Box({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  return <SearchBox initial={q.slice(0, 80)} />;
}

async function Results({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const viewer = await currentViewer();
  const signedIn = Boolean(viewer);

  if (q.length < 2) {
    const [tags, cooks] = await Promise.all([popularTags(16), suggestedCooks(viewer?.id ?? null, 6)]);
    return (
      <div className="grid gap-12 md:grid-cols-2">
        {tags.length ? (
          <section>
            <h2 className="display mb-4 text-2xl">Popular right now</h2>
            <ul className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <li key={t}>
                  <Link href={`/?tag=${encodeURIComponent(t)}`} className="block rounded-full border border-line px-4 py-2 font-medium capitalize hover:border-ink">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {cooks.length ? (
          <section>
            <h2 className="display mb-4 text-2xl">Cooks to follow</h2>
            <ul className="flex flex-col gap-4">
              {cooks.map((u) => (
                <li key={u.id}>
                  <UserRow user={u} signedIn={signedIn} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    );
  }

  const [recipes, users] = await Promise.all([
    searchRecipes({ q, viewerId: viewer?.id ?? null, limit: 24 }),
    searchUsers(q, viewer?.id ?? null, 6),
  ]);

  if (!recipes.length && !users.length) {
    return <Empty title={`Nothing for “${q}”`}>Try an ingredient you have, like &quot;paneer&quot; or &quot;coconut&quot;.</Empty>;
  }

  return (
    <div className="flex flex-col gap-12">
      {users.length ? (
        <section>
          <h2 className="display mb-4 text-2xl">Cooks</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((u) => (
              <li key={u.id}>
                <UserRow user={u} signedIn={signedIn} showFollow={false} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {recipes.length ? (
        <section>
          <h2 className="display mb-4 text-2xl">Recipes</h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 md:grid-cols-3 2xl:grid-cols-4">
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} signedIn={signedIn} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
