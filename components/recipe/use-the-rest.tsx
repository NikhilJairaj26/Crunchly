import type { LeftoverGroup } from "@/lib/types";
import { MiniRecipe } from "./mini";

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
      <p className="mt-1 text-ink-2">There&apos;s always half a packet left. Here&apos;s where it can go.</p>
      <div className="mt-7 flex flex-col gap-9">
        {groups.map((g) => (
          <div key={g.item}>
            <h3 className="mb-3 text-lg font-bold">
              Leftover {g.label.toLowerCase()}?
            </h3>
            <ul className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:mx-0 sm:px-0">
              {g.recipes.map((r) => (
                <li key={r.id} className="w-40 shrink-0 sm:w-44">
                  <MiniRecipe recipe={r} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
