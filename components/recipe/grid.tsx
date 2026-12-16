"use client";

import { useEffect, useRef, useState } from "react";

import type { Page, RecipeCard as Card } from "@/lib/types";
import { api } from "@/lib/client/api";
import { RecipeCard } from "./card";
import { RecipePost } from "./post";

type Props = {
  initial: Page<Card>;
  /** API path to fetch more from, without the cursor, e.g. "/feed?tab=explore". */
  source: string;
  signedIn: boolean;
  /** "feed" stacks full posts in one column; "grid" lays out small cards. */
  layout?: "grid" | "feed";
};

/**
 * Recipe grid that loads the next page as you scroll near the end.
 * Render it with key={source} so a new filter starts a fresh list.
 */
export function RecipeGrid({ initial, source, signedIn, layout = "grid" }: Props) {
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !cursor) return;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || state === "loading") return;
        setState("loading");
        try {
          const sep = source.includes("?") ? "&" : "?";
          const next = await api<Page<Card>>(`${source}${sep}cursor=${encodeURIComponent(cursor)}`);
          setItems((prev) => {
            const seen = new Set(prev.map((r) => r.id));
            return [...prev, ...next.items.filter((r) => !seen.has(r.id))];
          });
          setCursor(next.nextCursor);
          setState("idle");
        } catch {
          setState("error");
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cursor, source, state]);

  return (
    <>
      {layout === "feed" ? (
        <div className="flex flex-col gap-10">
          {items.map((recipe, i) => (
            <RecipePost key={recipe.id} recipe={recipe} signedIn={signedIn} priority={i < 1} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 2xl:grid-cols-4">
          {items.map((recipe, i) => (
            <RecipeCard key={recipe.id} recipe={recipe} signedIn={signedIn} priority={i < 3} />
          ))}
        </div>
      )}
      <div ref={sentinel} className="flex h-20 items-center justify-center text-sm text-ink-3">
        {state === "loading" ? "Loading more recipes…" : null}
        {state === "error" ? (
          <button type="button" className="underline" onClick={() => setState("idle")}>
            Couldn&apos;t load more. Try again
          </button>
        ) : null}
      </div>
    </>
  );
}

export function FeedSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-10" aria-label="Loading recipes">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="post p-3">
          <div className="mb-3 flex items-center gap-3 px-1">
            <div className="size-9 animate-pulse rounded-full bg-wash" />
            <div className="h-4 w-40 animate-pulse rounded bg-wash" />
          </div>
          <div className="aspect-[4/5] animate-pulse bg-wash" />
          <div className="mt-4 h-6 w-2/3 animate-pulse rounded bg-wash" />
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 md:grid-cols-3 2xl:grid-cols-4" aria-label="Loading recipes">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-[var(--radius-card)] bg-wash" />
          <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-wash" />
          <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-wash" />
        </div>
      ))}
    </div>
  );
}
