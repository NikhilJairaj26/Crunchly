import Link from "next/link";
import { Suspense } from "react";

import { FeedSkeleton as PostsSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { UserRow } from "@/components/user/user-row";
import { Hero } from "@/components/home/hero";
import { Plates } from "@/components/home/plates";
import { Empty } from "@/components/ui/empty";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { currentViewer } from "@/lib/session";
import { latestMade } from "@/lib/services/cook-log";
import { listQuestions } from "@/lib/services/help";
import { featuredRecipe, listFeed, popularTags, timeFilter } from "@/lib/services/recipes";
import { getKitchen, suggestedCooks } from "@/lib/services/users";
import { Tonight } from "@/components/recipe/tonight";
import { RecipePost } from "@/components/recipe/post";
import { FeedFilters, type FeedFilterState } from "@/components/recipe/feed-filters";
import type { DietKey } from "@/lib/kitchen";

type Search = { tab?: string; tag?: string; budget?: string; fit?: string; time?: string; quick?: string; few?: string };

export default function FeedPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}

function FeedSkeleton() {
  return (
    <div className="mx-auto max-w-[36rem]">
      <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-wash" />
      <PostsSkeleton />
    </div>
  );
}

async function Feed({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const viewer = await currentViewer();
  const tab = params.tab === "following" && viewer ? "following" : "explore";
  const tag = params.tag?.toLowerCase().slice(0, 24) || undefined;
  const budget = params.budget === "50" || params.budget === "100" ? params.budget : undefined;
  const time = ["15", "30", "slow"].find((t) => t === params.time) ?? (params.quick === "1" ? "30" : undefined);
  const few = params.few === "1";

  const kitchen = viewer ? await getKitchen(viewer.id) : null;
  const kitchenSet = Boolean(kitchen && (kitchen.gear.length || kitchen.diet !== "any"));
  // Once you've told us your kitchen, the feed sticks to it unless you switch it off.
  const fit = kitchenSet && params.fit !== "0";

  const [page, tags, cooks, made, questions, featured] = await Promise.all([
    listFeed({
      viewerId: viewer?.id ?? null,
      tab,
      tag,
      limit: 18,
      filters: {
        gear: fit ? kitchen!.gear : undefined,
        diet: fit ? (kitchen!.diet as DietKey) : undefined,
        maxCost: budget ? Number(budget) : undefined,
        ...timeFilter(time),
        maxServings: few ? 2 : undefined,
      },
    }),
    popularTags(14),
    suggestedCooks(viewer?.id ?? null, 4),
    latestMade(viewer?.id ?? null, 10),
    listQuestions({ viewerId: viewer?.id ?? null, limit: 8 }),
    // Only on the plain front page: a filter means they know what they want.
    tab === "explore" && !tag && !budget && !time && !few && params.fit !== "1" ? featuredRecipe(viewer?.id ?? null) : null,
  ]);

  const filterState: FeedFilterState = { tab, tag, budget, time, few, kitchenSet, fit };
  const source = `/feed?tab=${tab}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}${budget ? `&budget=${budget}` : ""}${fit ? "&fit=1" : ""}${time ? `&time=${time}` : ""}${few ? "&few=1" : ""}`;

  return (
    <div>
      {!viewer ? <Hero made={made} picks={page.items} /> : null}
      <div className="flex justify-center gap-14 xl:justify-between">
      <div className="w-full max-w-[36rem] min-w-0">
        <div className="mb-8 flex flex-col gap-4">
          {viewer ? (
            <div role="tablist" aria-label="Feed" className="flex gap-6 border-b border-line">
              {(["explore", "following"] as const).map((t) => (
                <Link
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  href={t === "explore" ? "/" : "/?tab=following"}
                  className={cn(
                    "display -mb-px border-b-[3px] pb-2 text-[1.45rem] leading-none transition-colors",
                    tab === t ? "border-ink text-ink" : "border-transparent text-ink-2 hover:text-ink",
                  )}
                >
                  {t === "explore" ? "Explore" : "Following"}
                </Link>
              ))}
            </div>
          ) : (
            <h2 id="recipes" className="display text-[2rem] leading-none">
              On the stove
            </h2>
          )}

          {viewer ? <Plates logs={made} /> : null}

          <FeedFilters state={filterState} tags={tags} />
        </div>

        {viewer && !kitchen?.onboarded ? <KitchenNudge /> : null}
        {tab === "explore" && !tag ? <Tonight /> : null}

        {featured ? (
          <section aria-labelledby="featured" className="mb-12">
            <h2 id="featured" className="display mb-4 text-2xl">
              Everyone should make this once
            </h2>
            <RecipePost recipe={featured} signedIn={Boolean(viewer)} priority />
          </section>
        ) : null}

        {page.items.length ? (
          <RecipeGrid key={source} initial={featured ? { ...page, items: page.items.filter((r) => r.id !== featured.id) } : page} source={source} signedIn={Boolean(viewer)} layout="feed" questions={tab === "explore" && !tag ? questions.items : []} viewerId={viewer?.id ?? null} />
        ) : tab === "following" ? (
          <Empty
            title="Quiet in here"
            action={
              <Link href="/search" className={buttonClass("primary")}>
                Find some cooks
              </Link>
            }
          >
            Follow a few people whose food you&apos;d happily eat, and their cooking lands here.
          </Empty>
        ) : (
          <Empty
            title={tag || budget || fit || time || few ? "Nothing fits all that" : "The stove's cold"}
            action={
              tag || budget || fit || time || few ? (
                <Link href={kitchenSet ? "/?fit=0" : "/"} className={buttonClass("outline")}>
                  Clear filters
                </Link>
              ) : (
                <Link href="/new" className={buttonClass("primary")}>
                  Write the first recipe
                </Link>
              )
            }
          >
            {fit ? "We're leaving out recipes that need things your kitchen doesn't have." : tag || budget || time || few ? "Take one filter off and look again." : "Got a dal you could make half asleep? Start with that."}
          </Empty>
        )}
      </div>

      {cooks.length ? (
        <aside className="sticky top-24 mt-17 hidden h-fit w-72 shrink-0 xl:block" aria-label="Cooks to follow">
          <div>
            <h2 className="display text-xl">Cooks to follow</h2>
            <p className="mb-4 text-ink-2">Have a nose around their kitchens.</p>
            <ul className="flex flex-col gap-4">
              {cooks.map((c) => (
                <li key={c.id}>
                  <UserRow user={c} signedIn={Boolean(viewer)} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      ) : null}
      </div>
    </div>
  );
}

function KitchenNudge() {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-wash px-5 py-4">
      <p className="min-w-0 flex-1">
        <span className="display block text-xl leading-tight">No oven? No mixie?</span>
        <span className="text-sm text-ink-2">Tick what you&apos;ve got and we&apos;ll leave out what you can&apos;t make.</span>
      </p>
      <Link href="/welcome?next=/" className={buttonClass("primary", "sm")}>
        Set up my kitchen
      </Link>
    </div>
  );
}
