import Image from "next/image";
import Link from "next/link";
import { CookingPot } from "@phosphor-icons/react/dist/ssr";

import type { CookLog } from "@/lib/types";
import { packetStyle } from "@/components/recipe/packet";
import { cn } from "@/lib/cn";

/** What people put on a plate lately. Each one opens their note on the recipe. */
export function Plates({ logs, size = "md" }: { logs: CookLog[]; size?: "md" | "lg" }) {
  if (!logs.length) return null;
  const lg = size === "lg";
  return (
    <ul aria-label="Cooked lately" className={cn("scrollbar-none -mx-4 flex overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0", lg ? "gap-6" : "gap-4")}>
      {logs.map((l) => {
        const src = l.photoUrl ?? l.recipe.coverUrl;
        return (
          <li key={l.id} className={cn("shrink-0", lg ? "w-32 sm:w-40" : "w-[5.6rem]")}>
            <Link href={`/r/${l.recipe.slug}#comments`} prefetch={false} className="group block text-center" style={packetStyle(l.recipe.title, l.recipe.slug)}>
              <span className="block aspect-square rounded-full bg-[var(--c)] p-[4%] transition-transform duration-300 ">
                <span className="relative flex h-full items-center justify-center overflow-hidden rounded-full border-[3px] border-counter text-[var(--t)]">
                  {src ? <Image src={src} alt="" fill sizes={lg ? "10rem" : "6rem"} className="object-cover" /> : <CookingPot size={lg ? 52 : 34} weight="fill" aria-hidden />}
                </span>
              </span>
              <span className="mt-2 block truncate text-sm leading-tight font-bold">{l.cook.name.split(" ")[0]}</span>
              <span className="block truncate text-xs text-ink-2">made {l.recipe.title[0].toLowerCase() + l.recipe.title.slice(1)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
