import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle, CookingPot, Timer, WarningCircle } from "@phosphor-icons/react/dist/ssr";

import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BigMinutes, packetStyle } from "@/components/recipe/packet";
import { Ingredients } from "@/components/recipe/ingredients";
import { LikeButton, LikeProvider, SaveButton } from "@/components/recipe/reactions";
import { Comments } from "@/components/recipe/comments";
import { OwnerActions } from "@/components/recipe/owner-actions";
import { ShareButton } from "@/components/recipe/share-button";
import { ReportButton } from "@/components/user/report-button";
import { UseTheRest } from "@/components/recipe/use-the-rest";
import { env } from "@/lib/env";
import { gearLabel, rupees } from "@/lib/kitchen";
import { listMadeBy } from "@/lib/services/cook-log";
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
    <div className="grid gap-10 md:grid-cols-2">
      <Skeleton className="aspect-square" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="mt-6 h-64" />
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
  const [comments, madeBy, leftovers, kitchen, questions] = await Promise.all([
    published ? listComments(recipe.id, viewer?.id ?? null) : Promise.resolve([]),
    published ? listMadeBy(recipe.id) : Promise.resolve({ cooks: [], total: 0 }),
    published ? leftoverIdeas(recipe, viewer?.id ?? null) : Promise.resolve([]),
    viewer ? getKitchen(viewer.id) : Promise.resolve(null),
    published ? listQuestions({ viewerId: viewer?.id ?? null, recipeId: recipe.id, limit: 4 }) : Promise.resolve({ items: [], nextCursor: null }),
  ]);
  const signedIn = Boolean(viewer);
  // Gear this recipe needs that the viewer said they don't have (only once they've set up their kitchen).
  const lacking = kitchen?.gear.length ? recipe.gear.filter((g) => !kitchen.gear.includes(g)) : [];

  const prep = formatMinutes(recipe.prepMinutes);
  const cook = formatMinutes(recipe.cookMinutes);
  const facts = [
    `Serves ${recipe.servings}`,
    recipe.costPerServing ? `${rupees(recipe.costPerServing)} a plate` : null,
    prep && cook ? `${prep} prep, ${cook} cooking` : null,
    { easy: "Easy", medium: "Takes some care", hard: "A project" }[recipe.difficulty],
    recipe.cuisine,
  ].filter(Boolean);

  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
    <article>
      {recipe.status === "hidden" ? (
        <p className="mb-4 rounded-xl bg-beet px-4 py-2.5 font-semibold text-paper lg:mr-14">We&apos;ve hidden this recipe after a report. Only you can see it.</p>
      ) : null}
      {recipe.status === "draft" ? (
        <p className="mb-4 rounded-xl bg-haldi px-4 py-2.5 font-semibold text-haldi-ink lg:mr-14">This is a draft. Only you can see it until you publish.</p>
      ) : null}

      {/* The packet, opened out: the dish, its name, and how long it takes. */}
      <header style={packetStyle(recipe.title, recipe.slug)} className={`packet -mx-4 -mt-6 grid rounded-none sm:mx-0 sm:mt-0 sm:rounded-2xl lg:mr-14 ${recipe.coverUrl ? "md:grid-cols-2" : ""}`}>
        {recipe.coverUrl ? (
          <div className="relative aspect-square md:aspect-auto md:min-h-[26rem]">
            <Image src={recipe.coverUrl} alt="" fill priority sizes="(min-width: 768px) 30rem, 100vw" className="object-cover" />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col justify-between gap-10 p-5 sm:p-7">
          <div>
            <h1 className={`display text-balance break-words ${recipe.title.length > 22 ? "text-[2.9rem] leading-[0.9] lg:text-[3.5rem]" : "text-[3.8rem] leading-[0.85] tracking-[-0.06em] lg:text-[5rem]"}`}>{recipe.title}</h1>
            <Link href={`/u/${recipe.author.username}`} className="mt-5 inline-flex items-center gap-3">
              <span className="rounded-full ring-2 ring-[var(--t)]">
                <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={40} />
              </span>
              <span className="font-bold underline-offset-4 hover:underline">{recipe.author.name}</span>
            </Link>
          </div>
          <div className="flex items-end justify-between gap-6">
            <ul className="leading-snug font-semibold">
              {facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {recipe.totalMinutes ? <BigMinutes minutes={recipe.totalMinutes} className="text-right text-[4.6rem] lg:text-[6rem]" /> : null}
          </div>
        </div>
      </header>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:mr-14">
        {published ? (
          <div className="-ml-2 flex items-center">
            <LikeButton />
            <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} withLabel />
            <ShareButton title={recipe.title} path={`/r/${recipe.slug}`} send={signedIn ? { recipeId: recipe.id } : undefined} />
            {!recipe.isOwner ? <ReportButton targetType="recipe" targetId={recipe.id} signedIn={signedIn} label="" /> : null}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          {recipe.isOwner ? <OwnerActions recipeId={recipe.id} slug={recipe.slug} username={recipe.author.username} /> : null}
          {recipe.steps.length ? (
            <Link href={`/r/${recipe.slug}/cook`} className={buttonClass("primary", "lg")}>
              <CookingPot size={20} weight="fill" />
              Start cooking
            </Link>
          ) : null}
        </div>
      </div>

      {recipe.summary ? <p className="mt-8 max-w-2xl text-[1.35rem] leading-snug font-medium text-pretty">{recipe.summary}</p> : null}

      <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <Ingredients items={recipe.ingredients} servings={recipe.servings} />
          <div className="mt-6">
            {recipe.gear.length ? (
              <>
                <p className="text-ink-2">
                  <span className="font-bold text-ink">You&apos;ll need</span> {recipe.gear.map(gearLabel).join(", ").toLowerCase()}
                </p>
                {kitchen?.gear.length ? (
                  lacking.length ? (
                    <p className="mt-1.5 flex items-start gap-1.5 font-semibold text-beet">
                      <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0" aria-hidden />
                      Your kitchen doesn&apos;t have: {lacking.map(gearLabel).join(", ").toLowerCase()}
                    </p>
                  ) : (
                    <p className="mt-1.5 flex items-center gap-1.5 font-semibold text-basil">
                      <CheckCircle size={20} weight="fill" aria-hidden />
                      Fits your kitchen
                    </p>
                  )
                ) : null}
              </>
            ) : (
              <p className="text-ink-2">
                <span className="font-bold text-ink">No special equipment.</span> A bowl and a spoon will do.
              </p>
            )}
          </div>
          {recipe.tags.length ? (
            <ul className="mt-5 -ml-2 flex flex-wrap gap-x-1" aria-label="Tags">
              {recipe.tags.map((t) => (
                <li key={t}>
                  <Link href={`/?tag=${encodeURIComponent(t)}`} className="inline-block rounded-md px-2 py-1 text-sm font-semibold text-ink-2 capitalize hover:bg-wash hover:text-ink">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="max-w-2xl min-w-0">
          <section aria-labelledby="method-heading">
            <h2 id="method-heading" className="display mb-6 text-2xl">
              Method
            </h2>
            <ol className="flex flex-col gap-8">
              {recipe.steps.map((s, i) => (
                <li key={s.id} className="grid grid-cols-[2.6rem_1fr] gap-x-2">
                  <span className="display text-[2.4rem] leading-[0.8] tabular" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <span className="sr-only">Step {i + 1}. </span>
                    <p className="text-[1.0625rem] leading-relaxed whitespace-pre-line">{s.body}</p>
                    {s.timerMinutes ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-wash px-3 py-1 text-sm font-semibold">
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
              <Comments
                recipeId={recipe.id}
                authorFirstName={recipe.author.name.split(" ")[0]}
                initial={comments}
                madeBy={madeBy}
                viewerId={viewer?.id ?? null}
                uploadsEnabled={Boolean(env.cloudinary)}
                nextPath={`/r/${recipe.slug}`}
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
                <ul className="mt-4 divide-y divide-line">
                  {questions.items.map((q) => (
                    <li key={q.id}>
                      <QuestionCard q={q} layout="row" viewerId={viewer?.id ?? null} />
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
        </div>
      </div>
    </article>
    </LikeProvider>
  );
}
