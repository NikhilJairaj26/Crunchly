import Link from "next/link";

import type { FridgeMatch } from "@/lib/types";
import { pantryItem } from "@/lib/pantry";
import { Packet } from "@/components/recipe/packet";

const label = (k: string) => pantryItem(k)?.label.toLowerCase() ?? k;

/** A dish next to the fridge: what you have for it, and what you'd still need. */
export function MatchCard({ match }: { match: FridgeMatch }) {
  const { recipe, have, missing } = match;
  return (
    <Link href={`/r/${recipe.slug}`} prefetch={false} className="group block">
      <Packet dish={recipe} className="transition-transform duration-200 group-hover:-translate-y-1" />
      <span className="mt-2.5 block px-1 text-sm leading-snug text-ink-2">
        <span className="font-bold text-basil">You have</span> {have.map(label).join(", ")}
      </span>
      {missing.length ? (
        <span className="mt-0.5 block px-1 text-sm leading-snug text-ink-2">
          <span className="font-bold text-beet">Still need</span> {missing.map(label).join(", ")}
        </span>
      ) : null}
    </Link>
  );
}
