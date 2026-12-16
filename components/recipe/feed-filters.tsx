import Link from "next/link";
import { Check, CookingPot, CurrencyInr, House, Timer, UserCircle, X } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/cn";

export type FeedFilterState = {
  tab: "explore" | "following";
  tag?: string;
  budget?: string;
  /** "15", "30" or "slow". */
  time?: string;
  few: boolean;
  /** The viewer has a kitchen setup, so "Fits my kitchen" can be offered. */
  kitchenSet: boolean;
  /** "Fits my kitchen" is on (it is by default once the kitchen is set up). */
  fit: boolean;
};

type Key = "tag" | "budget" | "time" | "few" | "fit";

/** Builds a feed URL from the current filters with some of them changed. */
export function feedHref(s: FeedFilterState, over: Partial<Record<Key, string | undefined>>) {
  const q = new URLSearchParams();
  const base: Record<Key, string | undefined> = {
    tag: s.tag,
    budget: s.budget,
    time: s.time,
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
 * Two rows: how long you've got, what your kitchen can do, money and portions; then dish tags in a strip that scrolls.
 */
export function FeedFilters({ state, tags }: { state: FeedFilterState; tags: string[] }) {
  const time = (value: string, label: string, icon: typeof Timer) => ({ key: value, label, icon, on: state.time === value, href: feedHref(state, { time: state.time === value ? undefined : value }) });
  const toggles = [
    time("15", "15 min", Timer),
    time("30", "30 min", Timer),
    time("slow", "Slow Sunday", CookingPot),
    state.kitchenSet ? { key: "fit", label: "Fits my kitchen", icon: House, on: state.fit, href: feedHref(state, { fit: state.fit ? "0" : undefined }) } : null,
    { key: "budget", label: "Under ₹50", icon: CurrencyInr, on: state.budget === "50", href: feedHref(state, { budget: state.budget === "50" ? undefined : "50" }) },
    { key: "few", label: "Serves 1–2", icon: UserCircle, on: state.few, href: feedHref(state, { few: state.few ? undefined : "1" }) },
  ].filter((t): t is NonNullable<typeof t> => Boolean(t));

  const anyOn = Boolean(state.tag || state.budget || state.time || state.few);

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Quick filters" className="scrollbar-none -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 sm:[mask-image:linear-gradient(90deg,#000_calc(100%-2.5rem),transparent)]">
        {toggles.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.key}
              href={t.href}
              aria-pressed={t.on}
              scroll={false}
              className={cn("chip", t.on && "chip-on")}
            >
              {t.on ? <Check size={15} weight="bold" aria-hidden /> : <Icon size={16} aria-hidden />}
              {t.label}
            </Link>
          );
        })}
        {anyOn ? (
          <Link
            href={feedHref(state, { tag: undefined, budget: undefined, time: undefined, few: undefined })}
            scroll={false}
            className="ml-1 shrink-0 text-sm text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            Clear
          </Link>
        ) : null}
      </nav>

      {state.tab === "explore" && tags.length ? (
        <nav
          aria-label="Dish types"
          className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 py-0.5 [mask-image:linear-gradient(90deg,#000_calc(100%-2.5rem),transparent)] sm:-mx-2.5 sm:px-0"
        >
          {tags.map((t) => {
            const on = state.tag === t;
            return (
              <Link
                key={t}
                href={feedHref(state, { tag: on ? undefined : t })}
                aria-current={on ? "page" : undefined}
                scroll={false}
                className={cn("shrink-0 rounded-md px-2.5 py-1 font-semibold", on ? "bg-accent text-accent-ink" : "text-ink-2 hover:bg-wash hover:text-ink")}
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
