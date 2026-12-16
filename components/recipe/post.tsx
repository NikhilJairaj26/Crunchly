import Link from "next/link";
import { Clock, ForkKnife, NotePencil } from "@phosphor-icons/react/dist/ssr";

import type { RecipeCard as Card } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { compactCount, formatMinutes, whenInWords } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { RecipeCover } from "./cover";
import { CardStamp, LikeButton, LikeProvider, SaveButton } from "./reactions";
import { ShareButton } from "./share-button";

/**
 * A recipe in the feed: who made it, the photo as a polaroid, the caption written underneath,
 * and the reactions along a perforated edge.
 */
export function RecipePost({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const time = formatMinutes(recipe.totalMinutes);
  const href = `/r/${recipe.slug}`;
  const forFew = recipe.servings <= 2;
  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
      <article className="post relative" style={{ "--tilt": tiltFor(recipe.slug, 0.6) } as React.CSSProperties}>
        <header className="flex items-center gap-3 px-4 pt-3.5 pb-3">
          <Link href={`/u/${recipe.author.username}`} className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={38} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-semibold text-ink">{recipe.author.name}</span>
              <span className="font-hand block truncate text-[0.98rem] text-ink-2">
                {recipe.status === "draft"
                  ? "draft, only you can see this"
                  : recipe.publishedAt
                    ? `cooked this ${whenInWords(recipe.publishedAt)}`
                    : `@${recipe.author.username}`}
              </span>
            </span>
          </Link>
          {recipe.cuisine ? (
            <span className="tape font-hand shrink-0 rotate-2 px-3.5 pt-1 pb-0.5 text-[0.98rem] leading-none text-ink">{recipe.cuisine}</span>
          ) : null}
        </header>

        <Link href={href} prefetch={false} className="relative block px-3" aria-label={recipe.title}>
          <RecipeCover
            slug={recipe.slug}
            title={recipe.title}
            coverUrl={recipe.coverUrl}
            cuisine={recipe.cuisine}
            priority={priority}
            sizes="(min-width: 640px) 34rem, 100vw"
            className="aspect-[4/5] rounded-[2px]"
          />
          <CardStamp className="right-6 -bottom-6 w-28" />
        </Link>

        <div className="px-5 pt-4 pb-1">
          <Link href={href} prefetch={false} className="group/title">
            <h2 className="display text-[1.75rem] leading-[1.9rem] text-balance group-hover/title:underline group-hover/title:decoration-2 group-hover/title:underline-offset-4">
              {recipe.title}
            </h2>
          </Link>
          {recipe.summary ? (
            <p className="font-hand mt-1.5 line-clamp-3 text-[1.15rem] leading-[1.6rem] text-ink-2">{recipe.summary}</p>
          ) : null}
          <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2" aria-label="At a glance">
            {time ? (
              <li className="inline-flex items-center gap-1.5">
                <Clock size={16} aria-hidden />
                {time}
              </li>
            ) : null}
            <li className="inline-flex items-center gap-1.5">
              <ForkKnife size={16} aria-hidden />
              <span className={forFew ? "marker font-semibold text-ink" : undefined}>
                {recipe.servings === 1 ? "Serves 1" : `Serves ${recipe.servings}`}
              </span>
            </li>
            <li className="capitalize">{recipe.difficulty}</li>
          </ul>
        </div>

        {recipe.status === "published" ? (
          <footer className="perforated mt-3 flex items-center gap-1 px-3 pt-2 pb-2.5">
            <LikeButton />
            <Link
              href={`${href}#comments`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 font-semibold text-ink-2 tabular hover:text-ink"
              aria-label={`${recipe.commentCount} notes`}
            >
              <NotePencil size={20} aria-hidden />
              {compactCount(recipe.commentCount)}
            </Link>
            <span className="ml-auto flex items-center">
              <ShareButton title={recipe.title} path={href} compact />
              <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} />
            </span>
          </footer>
        ) : (
          <div className="h-4" />
        )}
      </article>
    </LikeProvider>
  );
}
