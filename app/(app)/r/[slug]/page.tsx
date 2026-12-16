import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle, CookingPot, Clock, CurrencyInr, Timer, Users, WarningCircle } from "@phosphor-icons/react/dist/ssr";

import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RecipeCover } from "@/components/recipe/cover";
import { Ingredients } from "@/components/recipe/ingredients";
import { CardStamp, LikeButton, LikeProvider, SaveButton } from "@/components/recipe/reactions";
import { Comments } from "@/components/recipe/comments";
import { OwnerActions } from "@/components/recipe/owner-actions";
import { ShareButton } from "@/components/recipe/share-button";
import { ReportButton } from "@/components/user/report-button";
import { CookedIt } from "@/components/recipe/cooked-it";
import { UseTheRest } from "@/components/recipe/use-the-rest";
import { env } from "@/lib/env";
import { gearLabel, rupees } from "@/lib/kitchen";
import { listCookLogs } from "@/lib/services/cook-log";
import { listQuestions } from "@/lib/services/help";
import { QuestionCard } from "@/components/help/question-card";
import { getKitchen } from "@/lib/services/users";
import { formatMinutes } from "@/lib/format";
import { currentViewer } from "@/lib/session";
import { getRecipeBySlug, leftoverIdeas } from "@/lib/services/recipes";
import { listComments } from "@/lib/services/comments";
import { getRecipeMeta } from "@/lib/services/meta";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getRecipeMeta(slug);
  if (!meta) return { title: "Recipe" };
  const description = meta.summary ?? `A recipe by ${meta.author} on CrunchLy.`;
  return {
    title: meta.title,
    description,
    openGraph: { title: meta.title, description, type: "article" },
  };
}

export default function RecipePage({ params }: Props) {
  return (
    <Suspense fallback={<RecipeSkeleton />}>
      <Recipe params={params} />
    </Suspense>
  );
}

function RecipeSkeleton() {
  return (
    <div className="grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Skeleton className="aspect-[4/5] rounded-[var(--radius-card)]" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="mt-6 h-64" />
      </div>
    </div>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon size={22} className="text-ink-3" aria-hidden />
      <div>
        <dt className="text-xs text-ink-3">{label}</dt>
        <dd className="font-semibold tabular">{value}</dd>
      </div>
    </div>
  );
}

async function Recipe({ params }: Props) {
  const { slug } = await params;
  const viewer = await currentViewer();
  const recipe = await getRecipeBySlug(slug, viewer?.id ?? null);
  if (!recipe) notFound();
  const published = recipe.status === "published";
  const [comments, cooks, leftovers, kitchen, questions] = await Promise.all([
    published ? listComments(recipe.id, viewer?.id ?? null) : Promise.resolve([]),
    published ? listCookLogs(recipe.id, viewer?.id ?? null) : Promise.resolve([]),
    published ? leftoverIdeas(recipe, viewer?.id ?? null) : Promise.resolve([]),
    viewer ? getKitchen(viewer.id) : Promise.resolve(null),
    published ? listQuestions({ viewerId: viewer?.id ?? null, recipeId: recipe.id, limit: 4 }) : Promise.resolve({ items: [], nextCursor: null }),
  ]);
  const signedIn = Boolean(viewer);
  // Gear this recipe needs that the viewer said they don't have (only once they've set up their kitchen).
  const lacking = kitchen?.gear.length ? recipe.gear.filter((g) => !kitchen.gear.includes(g)) : [];

  const prep = formatMinutes(recipe.prepMinutes);
  const cook = formatMinutes(recipe.cookMinutes);

  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
    <article className="max-w-6xl">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Left: the dish */}
        <div className="lg:sticky lg:top-10 lg:self-start">
          <div className="index-card relative p-2.5" style={{ "--tilt": "-1deg" } as React.CSSProperties}>
            {recipe.cuisine ? (
              <span className="tape font-hand absolute -top-3.5 left-8 z-20 px-5 pt-1 pb-0.5 text-lg leading-none text-ink -rotate-2">
                {recipe.cuisine}
              </span>
            ) : null}
            <RecipeCover
              slug={recipe.slug}
              title={recipe.title}
              coverUrl={recipe.coverUrl}
              large
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[3/2] rounded-[3px] sm:aspect-[5/4] lg:aspect-[4/5]"
            />
            <CardStamp className="right-6 bottom-8 w-36" />
          </div>
          {recipe.status === "published" ? (
            <div className="mt-3 flex items-center justify-between">
              <div className="-ml-3 flex items-center">
                <LikeButton />
                <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} withLabel />
                <ShareButton title={recipe.title} path={`/r/${recipe.slug}`} />
              </div>
              {!recipe.isOwner ? <ReportButton targetType="recipe" targetId={recipe.id} signedIn={signedIn} /> : null}
            </div>
          ) : null}
        </div>

        {/* Right: how to make it */}
        <div className="min-w-0">
          {recipe.status === "draft" ? (
            <p className="mb-4 rounded-2xl bg-saffron/25 px-4 py-2.5 text-sm">
              This is a draft. Only you can see it until you publish.
            </p>
          ) : null}
          {recipe.tags.length ? (
            <ul className="mb-4 flex flex-wrap gap-2" aria-label="Tags">
              {recipe.tags.map((t) => (
                <li key={t}>
                  <Link href={`/?tag=${encodeURIComponent(t)}`} className="paper-label inline-block px-3 pt-1.5 pb-1 text-[1rem] capitalize odd:-rotate-1 even:rotate-1">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <h1 className="display text-[2.4rem] leading-[1] text-balance sm:text-[3.25rem]">{recipe.title}</h1>

          <Link href={`/u/${recipe.author.username}`} className="mt-5 inline-flex items-center gap-3 rounded-lg pr-3 hover:bg-wash">
            <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={40} />
            <span>
              <span className="block font-semibold leading-tight">{recipe.author.name}</span>
              <span className="block text-sm text-ink-3">@{recipe.author.username}</span>
            </span>
          </Link>

          {recipe.summary ? (
            <figure className="relative mt-7 max-w-prose -rotate-[0.6deg] rounded-[4px] bg-saffron/15 px-5 pt-5 pb-4">
              <span className="tape absolute -top-2.5 left-6 h-5 w-16 rotate-[-4deg]" aria-hidden />
              <blockquote className="font-hand text-[1.3rem] leading-snug text-ink">{recipe.summary}</blockquote>
              <figcaption className="font-hand mt-2 text-right text-lg text-ink-2">{recipe.author.name.split(" ")[0]}</figcaption>
            </figure>
          ) : null}

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-y border-line py-5">
            {prep ? <Fact icon={Clock} label="Prep" value={prep} /> : null}
            {cook ? <Fact icon={Timer} label="Cook" value={cook} /> : null}
            <Fact icon={Users} label="Serves" value={String(recipe.servings)} />
            <Fact icon={CookingPot} label="Effort" value={recipe.difficulty[0].toUpperCase() + recipe.difficulty.slice(1)} />
            {recipe.costPerServing ? <Fact icon={CurrencyInr} label="A plate" value={rupees(recipe.costPerServing)} /> : null}
          </dl>

          {recipe.gear.length ? (
            <div className="mt-4 text-[0.9375rem]">
              <p className="text-ink-2">
                <span className="font-semibold text-ink">You&apos;ll need</span> {recipe.gear.map(gearLabel).join(", ").toLowerCase()}
              </p>
              {kitchen?.gear.length ? (
                lacking.length ? (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-beet">
                    <WarningCircle size={18} weight="fill" aria-hidden />
                    Your kitchen doesn&apos;t have: {lacking.map(gearLabel).join(", ").toLowerCase()}
                  </p>
                ) : (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-basil">
                    <CheckCircle size={18} weight="fill" aria-hidden />
                    Fits your kitchen
                  </p>
                )
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-[0.9375rem] text-ink-2">
              <span className="font-semibold text-ink">No special equipment.</span> A bowl and a spoon will do.
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {recipe.steps.length ? (
              <Link href={`/r/${recipe.slug}/cook`} className={buttonClass("primary", "lg")}>
                <CookingPot size={20} weight="fill" />
                Start cooking
              </Link>
            ) : null}
            {recipe.isOwner ? <OwnerActions recipeId={recipe.id} slug={recipe.slug} username={recipe.author.username} /> : null}
          </div>

          <div className="mt-12">
            <Ingredients items={recipe.ingredients} servings={recipe.servings} />
          </div>

          <section aria-labelledby="method-heading" className="mt-14">
            <h2 id="method-heading" className="display mb-6 text-2xl">
              Method
            </h2>
            <ol className="flex flex-col gap-8">
              {recipe.steps.map((s, i) => (
                <li key={s.id} className="grid grid-cols-[2.5rem_1fr] gap-x-3">
                  <span className="display text-3xl leading-none text-basil tabular" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <span className="sr-only">Step {i + 1}. </span>
                    <p className="text-[1.0625rem] leading-relaxed whitespace-pre-line">{s.body}</p>
                    {s.timerMinutes ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-wash px-3 py-1 text-sm font-medium">
                        <Timer size={16} aria-hidden /> {formatMinutes(s.timerMinutes)}
                      </p>
                    ) : null}
                    {s.imageUrl ? (
                      <div className="relative mt-4 aspect-[3/2] overflow-hidden rounded-2xl bg-wash">
                        <Image src={s.imageUrl} alt={`Step ${i + 1}`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {published ? (
            <div className="mt-16 border-t border-line pt-10">
              <CookedIt
                recipeId={recipe.id}
                recipeSlug={recipe.slug}
                authorFirstName={recipe.author.name.split(" ")[0]}
                initial={cooks}
                total={recipe.madeCount}
                signedIn={signedIn}
                uploadsEnabled={Boolean(env.cloudinary)}
              />
            </div>
          ) : null}

          {published ? (
            <section aria-labelledby="questions-heading" className="mt-16 border-t border-line pt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="questions-heading" className="display text-2xl">
                    Stuck on something?
                  </h2>
                  <p className="mt-1 text-ink-2">
                    {questions.items.length
                      ? "Questions people asked about this recipe."
                      : "Ask about a step, a swap or what went wrong. Someone who's made it will help."}
                  </p>
                </div>
                <Link href={`/help?recipe=${recipe.id}`} className={buttonClass("outline")}>
                  Ask about this recipe
                </Link>
              </div>
              {questions.items.length ? (
                <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2">
                  {questions.items.map((q) => (
                    <li key={q.id}>
                      <QuestionCard q={q} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {leftovers.length ? (
            <div className="mt-16 border-t border-line pt-10">
              <UseTheRest groups={leftovers} />
            </div>
          ) : null}

          {published ? (
            <div className="mt-16 border-t border-line pt-10">
              <Comments recipeId={recipe.id} initial={comments} signedIn={signedIn} nextPath={`/r/${recipe.slug}`} />
            </div>
          ) : null}
        </div>
      </div>
    </article>
    </LikeProvider>
  );
}
