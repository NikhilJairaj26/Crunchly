import Link from "next/link";

import type { RecipeCard as Card } from "@/lib/types";
import { Packet } from "./packet";
import { LikeButton, LikeProvider, SaveButton } from "./reactions";

/** A dish as a small packet, for profiles, the Recipe box and search. */
export function RecipeCard({ recipe, signedIn, priority }: { recipe: Card; signedIn: boolean; priority?: boolean }) {
  const draft = recipe.status !== "published";
  return (
    <LikeProvider recipeId={recipe.id} liked={recipe.likedByMe} count={recipe.likeCount} signedIn={signedIn}>
      <article>
        <Link href={`/r/${recipe.slug}`} prefetch={false} className="block transition-transform duration-200 hover:-translate-y-1">
          <Packet dish={recipe} priority={priority} />
        </Link>
        <div className="mt-1 flex items-center justify-between gap-1">
          {draft ? (
            <span className="px-1 py-1.5 text-sm font-semibold text-beet">{recipe.status === "hidden" ? "Hidden after a report" : "Draft, only you see it"}</span>
          ) : (
            <>
              <Link href={`/u/${recipe.author.username}`} className="min-w-0 truncate px-1 text-sm text-ink-2 hover:text-ink">
                {recipe.author.name}
              </Link>
              <span className="flex shrink-0">
                <LikeButton size="sm" />
                <SaveButton recipeId={recipe.id} saved={recipe.savedByMe} signedIn={signedIn} size="sm" />
              </span>
            </>
          )}
        </div>
      </article>
    </LikeProvider>
  );
}
