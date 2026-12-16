import Link from "next/link";
import { Clock, ForkKnife } from "@phosphor-icons/react/dist/ssr";

import type { RecipeCard as Card } from "@/lib/types";
import { formatMinutes } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { RecipeCover } from "./cover";
import { CardStamp, LikeButton, LikeProvider, SaveButton } from "./reactions";

/** A recipe as a small polaroid, for profiles, saved recipes and search: photo, title, who made it. */
export function RecipeCard({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const time = formatMinutes(recipe.totalMinutes);
  const href = `/r/${recipe.slug}`;
  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
      <article className="post group/card relative flex flex-col p-2 pb-0" style={{ "--tilt": tiltFor(recipe.slug) } as React.CSSProperties}>
        {recipe.cuisine ? (
          <span className="tape font-hand absolute -top-3 left-4 z-20 px-3.5 pt-1 pb-0.5 text-[0.92rem] leading-none text-ink -rotate-2">
            {recipe.cuisine}
          </span>
        ) : null}

        <Link href={href} className="relative block" prefetch={false} aria-label={recipe.title}>
          <RecipeCover slug={recipe.slug} title={recipe.title} coverUrl={recipe.coverUrl} priority={priority} className="aspect-[4/5] rounded-[2px]" />
          <CardStamp className="-right-2 -bottom-6" />
        </Link>

        <div className="flex flex-1 flex-col px-1.5 pt-2.5 pb-1">
          {recipe.status === "draft" ? <span className="font-hand text-sm text-beet">Draft, only you can see this</span> : null}
          <Link href={href} prefetch={false} className={recipe.coverUrl ? "group/title" : "sr-only"}>
            <h3 className="display text-[1.2rem] leading-[1.35rem] text-balance group-hover/title:underline group-hover/title:decoration-2 group-hover/title:underline-offset-4">
              {recipe.title}
            </h3>
          </Link>
          <Link href={`/u/${recipe.author.username}`} className="font-hand mt-0.5 truncate text-[1.02rem] text-ink-2 hover:text-ink">
            from {recipe.author.name}
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[0.8125rem] text-ink-2">
            {time ? (
              <span className="inline-flex items-center gap-1">
                <Clock size={14} aria-hidden />
                {time}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <ForkKnife size={14} aria-hidden />
              <span className={recipe.servings <= 2 ? "marker font-semibold text-ink" : undefined}>Serves {recipe.servings}</span>
            </span>
          </div>

          {recipe.status === "published" ? (
            <div className="perforated -mx-3.5 mt-2.5 flex items-center justify-between px-1.5 pt-0.5 pb-0.5">
              <LikeButton size="sm" />
              <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} size="sm" />
            </div>
          ) : (
            <div className="h-3" />
          )}
        </div>
      </article>
    </LikeProvider>
  );
}
