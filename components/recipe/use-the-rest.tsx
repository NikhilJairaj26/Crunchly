import Link from "next/link";

import type { LeftoverGroup } from "@/lib/types";
import { formatMinutes } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { RecipeCover } from "./cover";

/**
 * Cooking for one means half a pack of paneer left in the fridge.
 * For each ingredient like that, a few other recipes that finish it off.
 */
export function UseTheRest({ groups }: { groups: LeftoverGroup[] }) {
  if (!groups.length) return null;
  return (
    <section aria-labelledby="rest-heading">
      <h2 id="rest-heading" className="display text-2xl">
        Use the rest
      </h2>
      <p className="mt-1 text-ink-2">Bought a whole pack for this? Here&apos;s what to make with what&apos;s left.</p>
      <div className="mt-7 flex flex-col gap-9">
        {groups.map((g) => (
          <div key={g.item}>
            <h3 className="font-hand mb-3.5 text-[1.3rem] leading-none text-ink">
              Leftover <span className="marker">{g.label.toLowerCase()}</span>?
            </h3>
            <ul className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:mx-0 sm:px-0">
              {g.recipes.map((r) => (
                <li key={r.id} className="w-40 shrink-0 sm:w-44">
                  <Link
                    href={`/r/${r.slug}`}
                    prefetch={false}
                    className="post group block p-1.5 pb-2.5"
                    style={{ "--tilt": tiltFor(`${g.item}${r.slug}`, 1.6) } as React.CSSProperties}
                  >
                    <RecipeCover slug={r.slug} title={r.title} coverUrl={r.coverUrl} sizes="11rem" className="aspect-square rounded-[2px]" />
                    <p className="display mt-2 px-1 text-[1rem] leading-[1.15rem] text-balance group-hover:underline">{r.title}</p>
                    {r.totalMinutes ? <p className="mt-0.5 px-1 text-xs text-ink-3">{formatMinutes(r.totalMinutes)}</p> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
