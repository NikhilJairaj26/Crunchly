import Link from "next/link";
import { Suspense } from "react";

import { GridSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { UserRow } from "@/components/user/user-row";
import { Empty } from "@/components/ui/empty";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { currentViewer } from "@/lib/session";
import { listFeed, popularTags } from "@/lib/services/recipes";
import { suggestedCooks } from "@/lib/services/users";

type Search = { tab?: string; tag?: string };

export default function FeedPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}

function FeedSkeleton() {
  return (
    <div className="max-w-6xl">
      <div className="mb-8 h-10 w-64 animate-pulse rounded-full bg-wash" />
      <GridSkeleton />
    </div>
  );
}

async function Feed({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const viewer = await currentViewer();
  const tab = params.tab === "following" && viewer ? "following" : "explore";
  const tag = params.tag?.toLowerCase().slice(0, 24) || undefined;

  const [page, tags, cooks] = await Promise.all([
    listFeed({ viewerId: viewer?.id ?? null, tab, tag, limit: 18 }),
    popularTags(10),
    suggestedCooks(viewer?.id ?? null, 4),
  ]);

  const source = `/feed?tab=${tab}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}`;

  return (
    <div className="flex gap-10">
      <div className="min-w-0 flex-1">
        {!viewer ? <Intro /> : null}

        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {viewer ? (
            <div role="tablist" aria-label="Feed" className="flex rounded-full bg-wash p-1">
              {(["explore", "following"] as const).map((t) => (
                <Link
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  href={t === "explore" ? "/" : "/?tab=following"}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-[0.9375rem] font-semibold capitalize transition-colors",
                    tab === t ? "bg-paper text-ink shadow-[0_1px_0_var(--line)]" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {t === "explore" ? "Explore" : "Following"}
                </Link>
              ))}
            </div>
          ) : (
            <h2 id="recipes" className="display text-2xl">
              Fresh from the kitchen
            </h2>
          )}

          {tab === "explore" && tags.length ? (
            <nav aria-label="Filter by tag" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <TagChip href="/" active={!tag}>
                All
              </TagChip>
              {tags.map((t) => (
                <TagChip key={t} href={`/?tag=${encodeURIComponent(t)}`} active={tag === t}>
                  {t}
                </TagChip>
              ))}
            </nav>
          ) : null}
        </div>

        {page.items.length ? (
          <RecipeGrid key={source} initial={page} source={source} signedIn={Boolean(viewer)} />
        ) : tab === "following" ? (
          <Empty
            title="Nothing here yet"
            action={
              <Link href="/search" className={buttonClass("primary")}>
                Find cooks to follow
              </Link>
            }
          >
            Recipes from people you follow show up here. Follow a few cooks whose food you&apos;d actually make.
          </Empty>
        ) : (
          <Empty
            title={tag ? `No ${tag} recipes yet` : "No recipes yet"}
            action={
              <Link href="/new" className={buttonClass("primary")}>
                Share the first one
              </Link>
            }
          />
        )}
      </div>

      {cooks.length ? (
        <aside className="sticky top-10 hidden h-fit w-72 shrink-0 xl:block" aria-label="Cooks to follow">
          <h2 className="display mb-4 text-xl">Cooks to follow</h2>
          <ul className="flex flex-col gap-4">
            {cooks.map((c) => (
              <li key={c.id}>
                <UserRow user={c} signedIn={Boolean(viewer)} />
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </div>
  );
}

function TagChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition-colors",
        active ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink-3 hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

function Intro() {
  return (
    <section className="mb-12 grid items-end gap-8 border-b border-line pb-10 md:grid-cols-[1.4fr_1fr]">
      <h1 className="display text-[2.9rem] leading-[0.95] text-balance sm:text-[4.2rem]">
        Recipes from people who actually cook them.
      </h1>
      <div>
        <p className="max-w-sm text-lg text-ink-2">
          Follow home cooks, save what you want to make tonight, and cook along one step at a time.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/signup" className={buttonClass("primary", "lg")}>
            Join CrunchLy
          </Link>
          <a href="#recipes" className={buttonClass("outline", "lg")}>
            Browse recipes
          </a>
        </div>
      </div>
    </section>
  );
}
