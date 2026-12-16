import Link from "next/link";
import { Clock } from "@phosphor-icons/react/dist/ssr";

import type { FridgeMatch } from "@/lib/types";
import { formatMinutes } from "@/lib/format";
import { rupees } from "@/lib/kitchen";
import { pantryItem } from "@/lib/pantry";
import { tiltFor } from "@/lib/tilt";
import { RecipeCover } from "@/components/recipe/cover";

const label = (k: string) => pantryItem(k)?.label.toLowerCase() ?? k;

/** A recipe pinned up next to the fridge: photo, what you have for it, what you'd still need. */
export function MatchCard({ match }: { match: FridgeMatch }) {
  const { recipe, have, missing } = match;
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <Link
      href={`/r/${recipe.slug}`}
      prefetch={false}
      className="post group block p-2 pb-3"
      style={{ "--tilt": tiltFor(recipe.slug) } as React.CSSProperties}
    >
      <div className="relative">
        <RecipeCover slug={recipe.slug} title={recipe.title} coverUrl={recipe.coverUrl} sizes="(min-width: 1024px) 18rem, 50vw" className="aspect-[5/4] rounded-[2px]" />
        {missing.length === 0 ? (
          <span className="tape font-hand absolute -top-2.5 right-3 rotate-3 px-3 pt-1 pb-0.5 text-[0.95rem] leading-none text-ink">Ready to cook</span>
        ) : null}
      </div>
      <div className="px-1.5 pt-2.5">
        <h3 className="display text-[1.15rem] leading-[1.3rem] text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
          {recipe.title}
        </h3>
        <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-2">
          <span className="font-semibold text-basil">You have</span> {have.map(label).join(", ")}
        </p>
        {missing.length ? (
          <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-2">
            <span className="font-semibold text-beet">Still need</span> {missing.map(label).join(", ")}
          </p>
        ) : null}
        <div className="mt-2 flex items-center gap-3 text-[0.8125rem] text-ink-3">
          {time ? (
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden />
              {time}
            </span>
          ) : null}
          {recipe.costPerServing ? <span>{rupees(recipe.costPerServing)} a plate</span> : null}
        </div>
      </div>
    </Link>
  );
}
