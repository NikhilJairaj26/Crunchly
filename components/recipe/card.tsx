import Link from "next/link";
import { ChatCircle, Clock } from "@phosphor-icons/react/dist/ssr";

import type { RecipeCard as Card } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { formatMinutes, compactCount } from "@/lib/format";
import { RecipeCover } from "./cover";
import { LikeButton, SaveButton } from "./reactions";

export function RecipeCard({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <article className="group flex flex-col">
      <Link href={`/r/${recipe.slug}`} className="block rounded-[var(--radius-card)]" prefetch={false}>
        <RecipeCover
          slug={recipe.slug}
          title={recipe.title}
          coverUrl={recipe.coverUrl}
          cuisine={recipe.cuisine}
          priority={priority}
          className="aspect-[4/5] rounded-[var(--radius-card)] transition-transform duration-300 group-hover:-rotate-1"
        />
        {recipe.status === "draft" ? (
          <span className="mt-3 inline-block rounded-full bg-saffron/30 px-2.5 py-0.5 text-xs font-semibold text-ink">Draft</span>
        ) : null}
        <h3 className="display mt-3 text-xl leading-tight text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
          {recipe.title}
        </h3>
      </Link>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2">
        {time ? (
          <span className="inline-flex items-center gap-1">
            <Clock size={16} aria-hidden />
            {time}
          </span>
        ) : null}
        <span className="capitalize">{recipe.difficulty}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <Link href={`/u/${recipe.author.username}`} className="flex min-w-0 items-center gap-2 text-sm text-ink-2 hover:text-ink">
          <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={26} />
          <span className="truncate">{recipe.author.name}</span>
        </Link>
        {recipe.status === "published" ? (
          <div className="-mr-2 flex items-center">
            <LikeButton recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn} size="sm" />
            <Link
              href={`/r/${recipe.slug}#comments`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink-2 tabular hover:text-ink"
              aria-label={`${recipe.commentCount} comments`}
            >
              <ChatCircle size={20} aria-hidden />
              {compactCount(recipe.commentCount)}
            </Link>
            <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} size="sm" />
          </div>
        ) : null}
      </div>
    </article>
  );
}
