import Link from "next/link";

import type { RecipeCard } from "@/lib/types";
import { Packet } from "./packet";

/** Just the packet, linked. For short rows of ideas. */
export function MiniRecipe({ recipe }: { recipe: RecipeCard }) {
  return (
    <Link href={`/r/${recipe.slug}`} prefetch={false} className="block transition-transform duration-200 hover:-translate-y-1">
      <Packet dish={recipe} sizes="12rem" />
    </Link>
  );
}
