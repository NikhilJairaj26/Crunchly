import Link from "next/link";

import type { CookLog, RecipeCard } from "@/lib/types";
import { Packet } from "@/components/recipe/packet";
import { buttonClass } from "@/components/ui/button";
import { whenInWords } from "@/lib/format";
import { Plates } from "./plates";

const first = (name: string) => name.split(" ")[0];
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** The front door when you're signed out: what people actually cooked. A new site falls back to its recipes. */
export function Hero({ made, picks }: { made: CookLog[]; picks: RecipeCard[] }) {
  return (
    <section className="mb-14">
      <h1 className="display max-w-[11ch] text-[3.6rem] leading-[0.88] tracking-[-0.06em] text-balance sm:text-[6rem]">What are you having tonight?</h1>
      <p className="mt-6 max-w-lg text-lg text-ink-2">
        {made.length ? (
          <>
            {made.slice(0, 2).map((m) => (
              <span key={m.id}>
                {first(m.cook.name)} made{" "}
                <Link href={`/r/${m.recipe.slug}`} className="font-semibold text-ink underline underline-offset-4">
                  {lower(m.recipe.title)}
                </Link>{" "}
                {whenInWords(m.createdAt)}.{" "}
              </span>
            ))}
            There&apos;s a place for yours.
          </>
        ) : (
          "Dal for the third night running still counts. Put it here, with how you make it."
        )}
      </p>
      <div className="mt-7 mb-10 flex flex-wrap items-center gap-3">
        <Link href="/signup" className={buttonClass("primary", "lg")}>
          Join CrunchLy
        </Link>
        <Link href="/fridge" className={buttonClass("secondary", "lg")}>
          Check my fridge
        </Link>
      </div>
      {made.length ? (
        <Plates logs={made} size="lg" />
      ) : picks.length ? (
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {picks.slice(0, 3).map((r) => (
            <li key={r.id}>
              <Link href={`/r/${r.slug}`}>
                <Packet dish={r} />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
