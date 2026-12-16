import Link from "next/link";
import { Check, CookingPot, CurrencyInr, Timer, UserCircle, X } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/cn";

export type FeedFilterState = {
  tab: "explore" | "following";
  tag?: string;
  budget?: string;
  quick: boolean;
  few: boolean;
  /** The viewer has a kitchen setup, so "Fits my kitchen" can be offered. */
  kitchenSet: boolean;
  /** "Fits my kitchen" is on (it is by default once the kitchen is set up). */
  fit: boolean;
};

type Key = "tag" | "budget" | "quick" | "few" | "fit";

/** Builds a feed URL from the current filters with some of them changed. */
export function feedHref(s: FeedFilterState, over: Partial<Record<Key, string | undefined>>) {
  const q = new URLSearchParams();
  const base: Record<Key, string | undefined> = {
    tag: s.tag,
    budget: s.budget,
    quick: s.quick ? "1" : undefined,
    few: s.few ? "1" : undefined,
    // "Fits my kitchen" is on by default, so only switching it off goes in the URL.
    fit: s.kitchenSet && !s.fit ? "0" : undefined,
  };
  if (s.tab === "following") q.set("tab", "following");
  for (const [k, v] of Object.entries({ ...base, ...over })) if (v) q.set(k, v);
  const str = q.toString();
  return str ? `/?${str}` : "/";
}

/**
 * Two rows: quick toggles for the things solo cooks filter by (what my kitchen can do, money, time,
 * portions), then dish tags in a strip that scrolls with soft edges.
 */
export function FeedFilters({ state, tags }: { state: FeedFilterState; tags: string[] }) {
  const toggles = [
    state.kitchenSet ? { key: "fit" as const, label: "Fits my kitchen", icon: CookingPot, on: state.fit, href: feedHref(state, { fit: state.fit ? "0" : undefined }) } : null,
    { key: "budget" as const, label: "Under ₹50", icon: CurrencyInr, on: state.budget === "50", href: feedHref(state, { budget: state.budget === "50" ? undefined : "50" }) },
    { key: "quick" as const, label: "30 min or less", icon: Timer, on: state.quick, href: feedHref(state, { quick: state.quick ? undefined : "1" }) },
    { key: "few" as const, label: "Serves 1–2", icon: UserCircle, on: state.few, href: feedHref(state, { few: state.few ? undefined : "1" }) },
  ].filter((t): t is NonNullable<typeof t> => Boolean(t));

  const anyOn = Boolean(state.tag || state.budget || state.quick || state.few);

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Quick filters" className="flex flex-wrap items-center gap-2">
        {toggles.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.key}
              href={t.href}
              aria-pressed={t.on}
              scroll={false}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[0.875rem] font-semibold transition-colors",
                t.on ? "bg-chosen text-chosen-ink" : "bg-paper text-ink-2 shadow-[0_0_0_1px_var(--paper-edge)] hover:text-ink",
              )}
            >
              {t.on ? <Check size={15} weight="bold" aria-hidden /> : <Icon size={16} aria-hidden />}
              {t.label}
            </Link>
          );
        })}
        {anyOn ? (
          <Link
            href={feedHref(state, { tag: undefined, budget: undefined, quick: undefined, few: undefined })}
            scroll={false}
            className="ml-1 text-sm text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            Clear
          </Link>
        ) : null}
      </nav>

      {state.tab === "explore" && tags.length ? (
        <nav
          aria-label="Dish types"
          className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 [mask-image:linear-gradient(90deg,transparent,#000_1rem,#000_calc(100%-2.5rem),transparent)] sm:mx-0 sm:px-1"
        >
          {tags.map((t) => {
            const on = state.tag === t;
            return (
              <Link
                key={t}
                href={feedHref(state, { tag: on ? undefined : t })}
                aria-current={on ? "page" : undefined}
                scroll={false}
                className={cn(
                  "font-hand inline-flex shrink-0 items-center gap-1 px-3 pt-1.5 pb-1 text-[1.02rem] leading-none transition-transform odd:-rotate-1 even:rotate-1",
                  on ? "tape text-ink" : "paper-label hover:-translate-y-px",
                )}
              >
                {t[0].toUpperCase() + t.slice(1)}
                {on ? <X size={12} weight="bold" aria-label="Remove" /> : null}
              </Link>
            );
          })}
          <span className="w-6 shrink-0" aria-hidden />
        </nav>
      ) : null}
    </div>
  );
}
