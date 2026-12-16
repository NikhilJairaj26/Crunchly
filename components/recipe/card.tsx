import Link from "next/link";
import { ChatCircle, Clock } from "@phosphor-icons/react/dist/ssr";

import type { RecipeCard as Card } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { compactCount, formatMinutes } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { RecipeCover } from "./cover";
import { CardStamp, LikeButton, LikeProvider, SaveButton } from "./reactions";

/** A recipe as an index card: cover on top, ruled card stock below, cuisine on a strip of tape. */
export function RecipeCard({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
      <article className="index-card group/card relative flex flex-col" style={{ "--tilt": tiltFor(recipe.slug) } as React.CSSProperties}>
        {recipe.cuisine ? (
          <span className="tape font-hand absolute -top-3 left-5 z-20 px-4 pt-1 pb-0.5 text-[0.95rem] leading-none text-ink -rotate-2">
            {recipe.cuisine}
          </span>
        ) : null}

        <Link href={`/r/${recipe.slug}`} className="block p-2 pb-0" prefetch={false} aria-label={recipe.title}>
          <div className="relative">
            <RecipeCover
              slug={recipe.slug}
              title={recipe.title}
              coverUrl={recipe.coverUrl}
              priority={priority}
              className="aspect-[4/5] rounded-[3px]"
            />
            <CardStamp className="-right-1 -bottom-7" />
          </div>
        </Link>

        <div className="ruled flex flex-1 flex-col pt-3 pr-3 pb-2 pl-9">
          {recipe.status === "draft" ? <span className="font-hand mb-0.5 text-sm text-beet">Draft, only you can see this</span> : null}
          {/* Photo covers need the title written on the card; typographic covers already show it. */}
          <Link href={`/r/${recipe.slug}`} prefetch={false} className={recipe.coverUrl ? "group/title" : "sr-only"}>
            <h3 className="display text-[1.3rem] leading-[1.6rem] text-balance group-hover/title:underline group-hover/title:decoration-2 group-hover/title:underline-offset-4">
              {recipe.title}
            </h3>
          </Link>
          {!recipe.coverUrl && recipe.summary ? (
            <p className="line-clamp-2 pr-10 text-[0.9375rem] leading-[1.6rem] text-ink-2">{recipe.summary}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-3 text-sm leading-[1.6rem] text-ink-2">
            {time ? (
              <span className="inline-flex items-center gap-1">
                <Clock size={15} aria-hidden />
                {time}
              </span>
            ) : null}
            <span className="capitalize">{recipe.difficulty}</span>
          </div>

          <Link href={`/u/${recipe.author.username}`} className="flex min-w-0 items-center gap-2 text-ink-2 hover:text-ink">
            <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={22} />
            <span className="font-hand truncate text-[1.05rem] leading-[1.6rem] text-ink">from {recipe.author.name}</span>
          </Link>

          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            {recipe.status === "published" ? (
              <div className="-ml-2 flex items-center">
                <LikeButton size="sm" />
                <Link
                  href={`/r/${recipe.slug}#comments`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink-2 tabular hover:text-ink"
                  aria-label={`${recipe.commentCount} comments`}
                >
                  <ChatCircle size={18} aria-hidden />
                  {compactCount(recipe.commentCount)}
                </Link>
                <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} size="sm" />
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </LikeProvider>
  );
}
