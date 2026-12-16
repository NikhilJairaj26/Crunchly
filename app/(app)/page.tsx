import Link from "next/link";
import { Suspense } from "react";

import { FeedSkeleton as PostsSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { UserRow } from "@/components/user/user-row";
import { RecipeCover } from "@/components/recipe/cover";
import type { RecipeCard as RecipeCardType } from "@/lib/types";
import { Empty } from "@/components/ui/empty";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { currentViewer } from "@/lib/session";
import { listFeed, popularTags } from "@/lib/services/recipes";
import { getKitchen, suggestedCooks } from "@/lib/services/users";
import { Tonight } from "@/components/recipe/tonight";
import type { DietKey } from "@/lib/kitchen";

type Search = { tab?: string; tag?: string; budget?: string; fit?: string };

export default function FeedPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}

function FeedSkeleton() {
  return (
    <div className="mx-auto max-w-[34rem]">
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

  const kitchen = viewer ? await getKitchen(viewer.id) : null;
  const kitchenSet = Boolean(kitchen && (kitchen.gear.length || kitchen.diet !== "any"));
  // Once you've told us your kitchen, the feed sticks to it unless you switch it off.
  const fit = kitchenSet && params.fit !== "0";

  const [page, tags, cooks] = await Promise.all([
    listFeed({
      viewerId: viewer?.id ?? null,
      tab,
      tag,
      limit: 18,
      filters: {
        gear: fit ? kitchen!.gear : undefined,
        diet: fit ? (kitchen!.diet as DietKey) : undefined,
        maxCost: budget ? Number(budget) : undefined,
      },
    }),
    popularTags(10),
    suggestedCooks(viewer?.id ?? null, 4),
  ]);

  const query = (over: Partial<Record<"tag" | "budget" | "fit", string | undefined>>) => {
    const q = new URLSearchParams();
    const next = { tag, budget, fit: kitchenSet && !fit ? "0" : undefined, ...over };
    if (tab === "following") q.set("tab", "following");
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/?${s}` : "/";
  };
  const source = `/feed?tab=${tab}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}${budget ? `&budget=${budget}` : ""}${fit ? "&fit=1" : ""}`;

  return (
    <div>
      {!viewer ? <Intro picks={page.items.filter((r) => r.coverUrl).slice(0, 3)} /> : null}
      <div className="flex justify-center gap-12">
      <div className="w-full max-w-[34rem] min-w-0">
        <div className="mb-8 flex flex-col gap-4">
          {viewer ? (
            <div role="tablist" aria-label="Feed" className="flex gap-6 border-b border-ink/10">
              {(["explore", "following"] as const).map((t) => (
                <Link
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  href={t === "explore" ? "/" : "/?tab=following"}
                  className={cn(
                    "display -mb-px border-b-[3px] pb-2 text-[1.45rem] leading-none transition-colors",
                    tab === t ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink",
                  )}
                >
                  {t === "explore" ? "Explore" : "Following"}
                </Link>
              ))}
            </div>
          ) : (
            <h2 id="recipes" className="display text-[1.75rem] leading-none">
              Cooked tonight
            </h2>
          )}

          <nav aria-label="Filter recipes" className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pt-1 pb-2 sm:mx-0 sm:px-0">
            {kitchenSet ? (
              <TagChip href={query({ fit: fit ? "0" : undefined })} active={fit}>
                Fits my kitchen
              </TagChip>
            ) : null}
            <TagChip href={query({ budget: budget === "50" ? undefined : "50" })} active={budget === "50"}>
              Under ₹50
            </TagChip>
            {tab === "explore" ? (
              <>
                <span className="mx-1 w-px shrink-0 self-stretch bg-ink/10" aria-hidden />
                <TagChip href={query({ tag: undefined })} active={!tag}>
                  All
                </TagChip>
                {tags.map((t) => (
                  <TagChip key={t} href={query({ tag: t })} active={tag === t}>
                    {t[0].toUpperCase() + t.slice(1)}
                  </TagChip>
                ))}
              </>
            ) : null}
          </nav>
        </div>

        {viewer && !kitchen?.onboarded ? <KitchenNudge /> : null}
        {tab === "explore" && !tag ? <Tonight /> : null}

        {page.items.length ? (
          <RecipeGrid key={source} initial={page} source={source} signedIn={Boolean(viewer)} layout="feed" />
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
            title={tag || budget || fit ? "Nothing matches those filters" : "No recipes yet"}
            action={
              tag || budget || fit ? (
                <Link href={kitchenSet ? "/?fit=0" : "/"} className={buttonClass("outline")}>
                  Clear filters
                </Link>
              ) : (
                <Link href="/new" className={buttonClass("primary")}>
                  Share the first one
                </Link>
              )
            }
          >
            {fit ? "Your kitchen setup hides recipes that need equipment you don't have." : null}
          </Empty>
        )}
      </div>

      {cooks.length ? (
        <aside className="sticky top-10 hidden h-fit w-72 shrink-0 xl:block" aria-label="Cooks to follow">
          <div className="post px-5 pt-4 pb-5" style={{ "--tilt": "0.8deg" } as React.CSSProperties}>
            <h2 className="display text-xl">Cooks to follow</h2>
            <p className="font-hand mb-4 text-[1.02rem] leading-snug text-ink-2">People cooking for one or two, like you.</p>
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
    <div className="post mb-8 flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4" style={{ "--tilt": "0.5deg" } as React.CSSProperties}>
      <p className="min-w-0 flex-1">
        <span className="display block text-lg leading-tight">Only see what you can cook</span>
        <span className="text-sm text-ink-2">Tell us what&apos;s in your kitchen. It takes 20 seconds.</span>
      </p>
      <Link href="/welcome?next=/" className={buttonClass("primary", "sm")}>
        Set up my kitchen
      </Link>
    </div>
  );
}

function TagChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "font-hand shrink-0 px-3.5 pt-1.5 pb-1 text-[1.05rem] leading-none transition-[color,transform] odd:-rotate-1 even:rotate-1",
        active ? "tape text-ink" : "rounded-[3px] bg-paper text-ink-2 shadow-[0_0_0_1px_rgb(23_35_26/0.08)] hover:-translate-y-px hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

function Intro({ picks }: { picks: RecipeCardType[] }) {
  return (
    <section className="mx-auto mb-16 grid max-w-5xl items-center gap-12 pt-2 md:grid-cols-[1.15fr_1fr]">
      <div>
        <h1 className="display text-[3rem] leading-[0.92] text-balance sm:text-[4.4rem]">Cooking for one is still cooking.</h1>
        <p className="mt-5 max-w-md text-lg text-ink-2">
          CrunchLy is where students, bachelors and anyone eating alone tonight post what they made. Steal a dinner, stamp it
          when you&apos;ve tasted it, leave a note for the next person.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/signup" className={buttonClass("primary", "lg")}>
            Join CrunchLy
          </Link>
          <a href="#recipes" className={buttonClass("outline", "lg")}>
            See what people cooked
          </a>
        </div>
        <p className="font-hand mt-6 text-[1.15rem] text-ink-2">
          Most recipes here serve <span className="marker text-ink">one or two</span>. No halving, no leftovers for a week.
        </p>
      </div>
      {picks.length ? (
        <div className="relative mx-auto hidden h-[25rem] w-[22rem] md:block" aria-hidden>
          {picks.map((r, i) => (
            <div
              key={r.id}
              className="post absolute w-56 p-2 pb-9"
              style={{
                left: ["0rem", "8rem", "3.5rem"][i],
                top: ["1.5rem", "0rem", "8.5rem"][i],
                "--tilt": ["-7deg", "6deg", "-1.5deg"][i],
                zIndex: i,
              } as React.CSSProperties}
            >
              <RecipeCover slug={r.slug} title={r.title} coverUrl={r.coverUrl} sizes="14rem" className="aspect-square rounded-[2px]" />
              <span className="font-hand absolute right-3 bottom-2 left-3 truncate text-center text-[1.05rem] text-ink">{r.title}</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
