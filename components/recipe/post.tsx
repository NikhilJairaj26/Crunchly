import Link from "next/link";
import { CookingPot, NotePencil } from "@phosphor-icons/react/dist/ssr";

import type { RecipeCard as Card } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { compactCount, whenInWords } from "@/lib/format";
import { Packet } from "./packet";
import { LikeButton, LikeProvider, SaveButton } from "./reactions";
import { ShareButton } from "./share-button";

const action = "inline-flex h-11 items-center gap-1.5 rounded-lg px-2 font-bold text-ink tabular hover:bg-wash sm:px-2.5";

/** A dish in the feed: who cooked it, the packet, what you can do with it, and the cook's own words. */
export function RecipePost({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const href = `/r/${recipe.slug}`;
  const where = [recipe.publishedAt ? whenInWords(recipe.publishedAt) : null, recipe.cuisine].filter(Boolean).join(", ");
  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
      <article>
        <Link href={`/u/${recipe.author.username}`} className="mb-3 flex w-fit max-w-full items-center gap-3 rounded-lg pr-2">
          <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={42} />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-bold">{recipe.author.name}</span>
            <span className="block truncate text-sm text-ink-2">{where || `@${recipe.author.username}`}</span>
          </span>
        </Link>

        <Link href={href} prefetch={false} className="-mx-4 block sm:mx-0" aria-label={recipe.title}>
          <Packet dish={recipe} size="lg" heading="h2" priority={priority} className="rounded-none sm:rounded-2xl" />
        </Link>

        <div className="-ml-2 flex items-center pt-1.5">
          <LikeButton />
          <Link href={`${href}#comments`} prefetch={false} className={action} aria-label={`${recipe.commentCount} notes`}>
            <NotePencil size={24} aria-hidden />
            {compactCount(recipe.commentCount)}
          </Link>
          <Link href={`${href}#cooked`} prefetch={false} className={action} aria-label={`${recipe.madeCount} cooks made it`}>
            <CookingPot size={24} aria-hidden />
            {compactCount(recipe.madeCount)}
            <span className="hidden sm:inline">made it</span>
          </Link>
          <span className="ml-auto flex items-center">
            <ShareButton title={recipe.title} path={href} compact send={signedIn ? { recipeId: recipe.id } : undefined} />
            <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} />
          </span>
        </div>
        {recipe.summary ? <p className="mt-1 line-clamp-3 text-pretty">{recipe.summary}</p> : null}
      </article>
    </LikeProvider>
  );
}
