import Link from "next/link";

import type { CookLog, RecipeCard } from "@/lib/types";
import { RecipeCover } from "@/components/recipe/cover";
import { buttonClass } from "@/components/ui/button";
import { whenInWords } from "@/lib/format";
import { latestMade } from "@/lib/services/cook-log";
import { listQuestions } from "@/lib/services/help";

const tilt = (deg: number) => ({ "--tilt": `${deg}deg` }) as React.CSSProperties;
const first = (name: string) => name.split(" ")[0];

/**
 * The front door for people who aren't signed in: what got cooked lately and a question that just got solved,
 * lying on a kitchen cloth. Everything in it is real; a new site falls back to recipes, then to one family card.
 */
export async function Hero({ picks }: { picks: RecipeCard[] }) {
  const [made, solved] = await Promise.all([latestMade(2), listQuestions({ viewerId: null, filter: "solved", limit: 1 })]);
  const question = solved.items[0];
  const prints = made.length ? made.map((m) => <MadePrint key={m.id} log={m} />) : picks.slice(0, 2).map((r) => <RecipePrint key={r.id} recipe={r} />);

  return (
    <section className="mx-auto mb-16 grid max-w-5xl items-center gap-x-14 gap-y-12 pt-2 md:grid-cols-[1fr_1.05fr]">
      <div>
        <h1 className="display text-[3.1rem] leading-[0.95] text-balance sm:text-[4.1rem]">What are you having tonight?</h1>
        <p className="mt-5 max-w-md text-lg text-ink-2">
          {made.length ? (
            <>
              {made.map((m, i) => (
                <span key={m.id}>
                  {i ? " " : null}
                  {first(m.cook.name)} made{" "}
                  <Link href={`/r/${m.recipe.slug}`} className="text-ink underline decoration-accent decoration-2 underline-offset-4">
                    {m.recipe.title[0].toLowerCase() + m.recipe.title.slice(1)}
                  </Link>{" "}
                  {whenInWords(m.createdAt)}.
                </span>
              ))}{" "}
              There&apos;s a place for yours.
            </>
          ) : (
            "Dal for the third night running still counts. Put it here, with how you make it."
          )}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/signup" className={buttonClass("primary", "lg")}>
            Join CrunchLy
          </Link>
          <Link href="/fridge" className={buttonClass("outline", "lg")}>
            Check my fridge
          </Link>
        </div>
      </div>

      <div className="cloth cloth-fringe mx-2 -rotate-1 py-9 pr-5 pl-14 sm:mx-0 sm:pr-8 sm:pl-16">
        {prints.length ? (
          <div className="grid grid-cols-2 items-start gap-5">{prints}</div>
        ) : (
          <FamilyCard />
        )}
        {question ? (
          <Link href={`/help/${question.id}`} className="post pinned relative mt-7 block px-5 pt-5 pb-3.5" style={tilt(1)}>
            <span className="absolute top-3 right-3 -rotate-6 rounded-md border-2 border-basil px-1.5 pt-0.5 text-[0.65rem] font-extrabold tracking-wider text-basil">
              SOLVED
            </span>
            <span className="display block pr-16 text-[1.15rem] leading-tight">{question.title}</span>
            <span className="font-hand mt-1.5 block text-ink-2">{first(question.author.name)} asked. It&apos;s fine now.</span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function MadePrint({ log }: { log: CookLog }) {
  return (
    <Link href={`/r/${log.recipe.slug}#comments`} className="post block p-2 pb-3 odd:mt-5" style={tilt(log.id.charCodeAt(0) % 2 ? -3 : 3)}>
      <RecipeCover slug={log.recipe.slug} title={log.recipe.title} coverUrl={log.photoUrl ?? log.recipe.coverUrl} sizes="14rem" className="aspect-square rounded-[2px]" />
      <span className="font-hand mt-2 line-clamp-3 px-1 text-[1.05rem] leading-snug text-ink">{log.note ?? log.recipe.title}</span>
      <span className="mt-1 block px-1 text-sm text-ink-2">{first(log.cook.name)}</span>
    </Link>
  );
}

function RecipePrint({ recipe }: { recipe: RecipeCard }) {
  return (
    <Link href={`/r/${recipe.slug}`} className="post block p-2 pb-3 odd:mt-5" style={tilt(recipe.id.charCodeAt(0) % 2 ? -3 : 3)}>
      <RecipeCover slug={recipe.slug} title={recipe.title} coverUrl={recipe.coverUrl} sizes="14rem" className="aspect-square rounded-[2px]" />
      <span className="font-hand mt-2 block px-1 text-[1.05rem] leading-snug text-ink">{recipe.title}</span>
      <span className="mt-1 block px-1 text-sm text-ink-2">{first(recipe.author.name)}</span>
    </Link>
  );
}

function FamilyCard() {
  return (
    <div className="post" style={tilt(-1.5)}>
      <div className="ruled px-6 pt-5 pb-5 pl-11">
        <p className="display text-[1.9rem] leading-[2.4rem]">Dal tadka</p>
        <ul className="font-hand text-[1.2rem] leading-[1.6rem]">
          <li>1 cup toor dal, washed</li>
          <li>1 tomato, ½ tsp turmeric</li>
          <li>3 whistles</li>
          <li>ghee, cumin, garlic at the very end</li>
        </ul>
      </div>
    </div>
  );
}
